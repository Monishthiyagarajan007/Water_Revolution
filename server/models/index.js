require('node:dns').setServers(['8.8.8.8', '1.1.1.1'])
const mongoose = require('mongoose')
const { Schema, model, models } = mongoose

const userSchema = new Schema({
  phone: { type: String, required: true, unique: true, index: true, match: /^\+?\d{10,15}$/ },
  name: { type: String, trim: true, maxlength: 100 },
  role: { type: String, enum: ['customer', 'driver', 'admin'], default: 'customer', index: true },
  isActive: { type: Boolean, default: true },
  refreshTokenHash: { type: String, select: false },
}, { timestamps: true })

const addressSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  label: { type: String, enum: ['Home', 'Office', 'Other'], default: 'Home' },
  line1: { type: String, required: true, maxlength: 200 }, landmark: { type: String, maxlength: 120 },
  floor: { type: String, maxlength: 20 }, pincode: { type: String, required: true, match: /^\d{6}$/ },
  location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], default: [80.224, 13.041] } },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true })
addressSchema.index({ location: '2dsphere' })

const supplierSchema = new Schema({ name: { type: String, required: true }, serviceZones: [String], stock: { full: { type: Number, default: 0 }, empty: { type: Number, default: 0 }, damaged: { type: Number, default: 0 } }, isActive: { type: Boolean, default: true } }, { timestamps: true })
const driverSchema = new Schema({ user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true }, supplier: { type: Schema.Types.ObjectId, ref: 'Supplier' }, isAvailable: { type: Boolean, default: false }, vehicleNumber: String, lastLocation: { lat: Number, lng: Number, updatedAt: Date } }, { timestamps: true })
const productSchema = new Schema({ name: { type: String, required: true }, slug: { type: String, unique: true }, description: String, size: String, price: { type: Number, min: 0, required: true }, deposit: { type: Number, default: 0 }, category: String, isActive: { type: Boolean, default: true }, stock: { type: Number, default: 0 } }, { timestamps: true })
const orderSchema = new Schema({
  customer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }, supplier: { type: Schema.Types.ObjectId, ref: 'Supplier' }, driver: { type: Schema.Types.ObjectId, ref: 'Driver', index: true },
  address: { type: Schema.Types.ObjectId, ref: 'Address', required: true }, items: [{ product: { type: Schema.Types.ObjectId, ref: 'Product' }, name: String, quantity: { type: Number, min: 1 }, unitPrice: Number, deposit: { type: Number, default: 0 } }],
  seedKey: { type: String, unique: true, sparse: true },
  status: { type: String, enum: ['placed', 'accepted', 'out_for_delivery', 'delivered', 'cancelled'], default: 'placed', index: true },
  statusHistory: [{ status: String, at: { type: Date, default: Date.now }, note: String }], paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paymentMethod: { type: String, enum: ['cod', 'upi', 'card', 'netbanking', 'wallet'], default: 'cod' }, itemTotal: Number, depositTotal: { type: Number, default: 0 }, deliveryFee: { type: Number, default: 25 }, total: Number,
  emptyCansToReturn: { type: Number, default: 0 }, slot: String, placedAt: { type: Date, default: Date.now }, deliveredAt: Date,
}, { timestamps: true })
orderSchema.index({ status: 1, createdAt: -1 }); orderSchema.index({ customer: 1, createdAt: -1 }); orderSchema.index({ driver: 1, status: 1 })
const canLedgerSchema = new Schema({ customer: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true }, cansHeld: { type: Number, default: 0 }, depositPaid: { type: Number, default: 0 }, cansReturned: { type: Number, default: 0 }, history: [{ order: { type: Schema.Types.ObjectId, ref: 'Order' }, type: { type: String, enum: ['delivered', 'returned', 'deposit_paid', 'deposit_refunded'] }, quantity: Number, amount: Number, createdAt: { type: Date, default: Date.now } }] }, { timestamps: true })
const deliverySchema = new Schema({ order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, unique: true }, driver: { type: Schema.Types.ObjectId, ref: 'Driver', index: true }, fullOut: Number, emptyIn: Number, timestamp: Date, locationTrail: [{ lat: Number, lng: Number, at: Date }] }, { timestamps: true })
const subscriptionSchema = new Schema({ customer: { type: Schema.Types.ObjectId, ref: 'User', index: true }, product: { type: Schema.Types.ObjectId, ref: 'Product' }, quantity: { type: Number, min: 1 }, daysOfWeek: [Number], timeSlot: String, isActive: { type: Boolean, default: true }, nextOrderAt: Date }, { timestamps: true })
const paymentSchema = new Schema({ order: { type: Schema.Types.ObjectId, ref: 'Order', index: true }, customer: { type: Schema.Types.ObjectId, ref: 'User', index: true }, amount: Number, method: String, providerOrderId: String, providerPaymentId: String, status: { type: String, enum: ['created', 'authorized', 'captured', 'failed', 'refunded'], default: 'created' }, webhookVerifiedAt: Date }, { timestamps: true })
const walletTransactionSchema = new Schema({ customer: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true, immutable: true }, type: { type: String, enum: ['credit', 'debit', 'deposit', 'refund'], required: true, immutable: true }, amount: { type: Number, required: true, immutable: true }, balanceAfter: { type: Number, immutable: true }, reference: { type: String, immutable: true }, description: { type: String, immutable: true } }, { timestamps: true })
for (const operation of ['updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'deleteOne', 'deleteMany']) {
  walletTransactionSchema.pre(operation, function rejectWalletMutation() { throw new Error('Wallet transactions are immutable') })
}
walletTransactionSchema.pre('deleteOne', { document: true, query: false }, function rejectDocumentDelete() { throw new Error('Wallet transactions are immutable') })
const couponSchema = new Schema({ code: { type: String, unique: true, uppercase: true }, type: { type: String, enum: ['flat', 'percent'] }, value: Number, minimumOrder: { type: Number, default: 0 }, maxDiscount: Number, expiresAt: Date, isActive: { type: Boolean, default: true } }, { timestamps: true })
const ticketSchema = new Schema({ customer: { type: Schema.Types.ObjectId, ref: 'User', index: true }, order: { type: Schema.Types.ObjectId, ref: 'Order' }, category: { type: String, enum: ['water_quality', 'late_delivery', 'wrong_count', 'other'] }, message: { type: String, maxlength: 2000 }, status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open' } }, { timestamps: true })
const reviewSchema = new Schema({ order: { type: Schema.Types.ObjectId, ref: 'Order', unique: true }, customer: { type: Schema.Types.ObjectId, ref: 'User', index: true }, rating: { type: Number, min: 1, max: 5 }, comment: { type: String, maxlength: 1000 } }, { timestamps: true })

const register = (name, schema) => models[name] || model(name, schema)
module.exports = {
  User: register('User', userSchema), Address: register('Address', addressSchema), Supplier: register('Supplier', supplierSchema), Driver: register('Driver', driverSchema), Product: register('Product', productSchema), Order: register('Order', orderSchema), CanLedger: register('CanLedger', canLedgerSchema), Delivery: register('Delivery', deliverySchema), Subscription: register('Subscription', subscriptionSchema), Payment: register('Payment', paymentSchema), WalletTransaction: register('WalletTransaction', walletTransactionSchema), Coupon: register('Coupon', couponSchema), Ticket: register('Ticket', ticketSchema), Review: register('Review', reviewSchema),
}
