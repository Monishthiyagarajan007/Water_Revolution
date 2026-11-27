const express = require('express')
const { z } = require('zod')
const { requireAuth, allowRoles } = require('../middleware/auth')
const { validate } = require('../middleware/validate')
const { listProducts, createOrder, listMyOrders } = require('../controllers/catalogController')

const router = express.Router()
const orderSchema = z.object({
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(20) })).min(1).max(12),
  paymentMethod: z.enum(['cod', 'upi', 'card', 'netbanking', 'wallet']).default('cod'),
  emptyCansToReturn: z.number().int().min(0).max(20).default(0),
  addressId: z.string().regex(/^[a-f\d]{24}$/i),
})

router.get('/products', listProducts)
router.post('/orders', requireAuth, allowRoles('customer'), validate(orderSchema), createOrder)
router.get('/orders/mine', requireAuth, allowRoles('customer'), listMyOrders)

module.exports = { router }
