const { Product, Order, Address, CanLedger } = require('../models')
const { getActiveProducts, getProductsBySlugs } = require('../services/catalogService')
const { calculateOrderTotals } = require('../services/orderPricingService')

async function listProducts(_req, res, next) {
  try { res.json({ products: await getActiveProducts() }) } catch (error) { next(error) }
}

async function createOrder(req, res, next) {
  try {
    const { items: requested, addressId, paymentMethod, emptyCansToReturn } = req.validatedBody
    const address = await Address.findOne({ _id: addressId, user: req.user._id }).select('_id')
    if (!address) return res.status(400).json({ error: 'Choose a saved delivery address' })
    const records = await getProductsBySlugs(requested.map((item) => item.productId))
    const bySlug = new Map(records.map((product) => [product.slug, product]))
    const items = requested.map(({ productId, quantity }) => {
      const product = bySlug.get(productId)
      if (!product) return null
      return { product: product._id, name: product.name, quantity, unitPrice: product.price, deposit: product.deposit || 0 }
    })
    if (items.some((item) => !item)) return res.status(400).json({ error: 'One or more products are unavailable' })
    const canCount = items.filter((item) => item.deposit > 0).reduce((sum, item) => sum + item.quantity, 0)
    const ledger = await CanLedger.findOne({ customer: req.user._id }).select('cansHeld').lean()
    if (emptyCansToReturn > Math.min(canCount, ledger?.cansHeld || 0)) return res.status(400).json({ error: 'Returned cans cannot exceed your current empty-can balance' })
    const totals = calculateOrderTotals(items, emptyCansToReturn)
    if (totals.error) return res.status(400).json({ error: totals.error })
    const order = await Order.create({ customer: req.user._id, address: address._id, items, ...totals, emptyCansToReturn, paymentMethod, statusHistory: [{ status: 'placed', note: 'Order placed' }] })
    return res.status(201).json({ order })
  } catch (error) { return next(error) }
}

async function listMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 }).limit(50).lean()
    return res.json({ orders })
  } catch (error) { return next(error) }
}

module.exports = { listProducts, createOrder, listMyOrders }
