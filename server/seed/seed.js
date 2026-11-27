const path = require('node:path')
require('dotenv').config({ path: path.resolve(__dirname, '../../.env.development.local') })
require('dotenv').config({ path: path.resolve(__dirname, '../.env') })
const mongoose = require('mongoose')
const { User, Address, Supplier, Driver, Product, Order, CanLedger, Subscription, Coupon } = require('../models')

const productSeed = [
  { slug: 'can20', name: '20L water can', description: 'Mineral water · reusable can', size: '20L', price: 40, deposit: 200, category: 'can', stock: 100 },
  { slug: 'pump20', name: '20L can + pump', description: 'Can with an easy-fit dispenser', size: '20L', price: 179, deposit: 200, category: 'can', stock: 100 },
  { slug: 'pack5', name: '5L water pack', description: 'Pure drinking water · 4 bottles', size: '5L', price: 100, category: 'pack', stock: 100 },
  { slug: 'case1', name: '1L bottle case', description: 'Pack of 12 · on-the-go', size: '12 × 1L', price: 180, category: 'case', stock: 100 },
]

async function run() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required. Configure it in server/.env or the project environment.')
  await mongoose.connect(process.env.MONGODB_URI)
  const supplier = await Supplier.findOneAndUpdate({ name: 'Neighbourhood Water Co.' }, { $setOnInsert: { name: 'Neighbourhood Water Co.', serviceZones: ['Mambalam', 'T. Nagar'], stock: { full: 300, empty: 120, damaged: 2 } } }, { upsert: true, new: true })
  const products = await Promise.all(productSeed.map((product) => Product.findOneAndUpdate({ slug: product.slug }, { $set: { ...product, isActive: true } }, { upsert: true, new: true, runValidators: true })))
  const customers = await Promise.all(Array.from({ length: 10 }, (_, index) => User.findOneAndUpdate({ phone: `90000000${String(index + 1).padStart(2, '0')}` }, { $setOnInsert: { name: ['Ananya', 'Karthik', 'Meera', 'Arjun', 'Divya', 'Vikram', 'Priya', 'Ravi', 'Nila', 'Sanjay'][index], role: 'customer' } }, { upsert: true, new: true })))
  const addresses = await Promise.all(customers.map((customer, index) => Address.findOneAndUpdate({ user: customer._id, label: 'Home' }, { $setOnInsert: { user: customer._id, label: 'Home', line1: `${10 + index}, Brindavan Street`, landmark: 'Bus stand', pincode: '600033', isDefault: true } }, { upsert: true, new: true })))
  const driverUsers = await Promise.all(Array.from({ length: 3 }, (_, index) => User.findOneAndUpdate({ phone: `98800000${String(index + 1).padStart(2, '0')}` }, { $setOnInsert: { name: ['Mohan', 'Suresh', 'Kavin'][index], role: 'driver' } }, { upsert: true, new: true })))
  const drivers = await Promise.all(driverUsers.map((user, index) => Driver.findOneAndUpdate({ user: user._id }, { $setOnInsert: { user: user._id, supplier: supplier._id, isAvailable: index === 0, vehicleNumber: `TN 09 AB ${4100 + index}` } }, { upsert: true, new: true })))
  await Promise.all(customers.map((customer, index) => CanLedger.findOneAndUpdate({ customer: customer._id }, { $setOnInsert: { customer: customer._id, cansHeld: index % 4, depositPaid: (index % 4) * 200, cansReturned: 5 + index } }, { upsert: true, new: true })))
  const statuses = ['placed', 'accepted', 'out_for_delivery', 'delivered', 'cancelled']
  for (let index = 0; index < 30; index += 1) {
    const status = statuses[index % statuses.length]
    const customer = customers[index % customers.length]
    const product = products[index % products.length]
    const quantity = (index % 3) + 1
    const itemTotal = product.price * quantity
    await Order.findOneAndUpdate({ seedKey: `demo-order-${index + 1}` }, { $setOnInsert: {
      seedKey: `demo-order-${index + 1}`, customer: customer._id, supplier: supplier._id, driver: drivers[index % drivers.length]._id, address: addresses[index % addresses.length]._id,
      items: [{ product: product._id, name: product.name, quantity, unitPrice: product.price, deposit: product.deposit || 0 }],
      status, statusHistory: [{ status: 'placed', at: new Date(Date.now() - (index + 1) * 3600_000), note: 'Demo order placed' }, ...(status !== 'placed' ? [{ status, at: new Date(Date.now() - index * 1800_000), note: 'Demo status update' }] : [])],
      paymentStatus: status === 'delivered' ? 'paid' : 'pending', paymentMethod: index % 2 ? 'cod' : 'upi', itemTotal, depositTotal: product.deposit ? product.deposit * quantity : 0,
      deliveryFee: itemTotal >= 299 ? 0 : 25, total: itemTotal + (product.deposit || 0) * quantity + (itemTotal >= 299 ? 0 : 25), emptyCansToReturn: product.deposit ? quantity % 2 : 0,
      placedAt: new Date(Date.now() - (index + 1) * 3600_000), ...(status === 'delivered' ? { deliveredAt: new Date(Date.now() - index * 1800_000) } : {}),
    } }, { upsert: true, new: true })
  }
  const subscriptions = customers.slice(0, 3).map((customer, index) => Subscription.findOneAndUpdate({ customer: customer._id, product: products[0]._id }, { $setOnInsert: { customer: customer._id, product: products[0]._id, quantity: index + 1, daysOfWeek: [1, 3, 5], timeSlot: '09:00-11:00', isActive: true, nextOrderAt: new Date(Date.now() + 86400_000) } }, { upsert: true, new: true }))
  await Promise.all(subscriptions)
  await Promise.all([
    Coupon.findOneAndUpdate({ code: 'FRESH20' }, { $setOnInsert: { code: 'FRESH20', type: 'percent', value: 20, maxDiscount: 60, minimumOrder: 100, isActive: true, expiresAt: new Date(Date.now() + 30 * 86400_000) } }, { upsert: true }),
    Coupon.findOneAndUpdate({ code: 'WATER30' }, { $setOnInsert: { code: 'WATER30', type: 'flat', value: 30, minimumOrder: 200, isActive: true, expiresAt: new Date(Date.now() + 30 * 86400_000) } }, { upsert: true }),
  ])
  console.log('Seed complete: 1 supplier, 3 drivers, 10 customers, 4 products, 30 orders, 3 subscriptions, 2 coupons.')
}

run().catch((error) => { console.error('Seed failed:', error.message); process.exitCode = 1 }).finally(() => mongoose.disconnect())
