const express = require('express')
const { z } = require('zod')
const { Address } = require('../models')
const { requireAuth, allowRoles } = require('../middleware/auth')
const { validate } = require('../middleware/validate')

const router = express.Router()
const addressSchema = z.object({
  label: z.enum(['Home', 'Office', 'Other']).default('Home'),
  line1: z.string().trim().min(5).max(200),
  landmark: z.string().trim().max(120).optional().default(''),
  floor: z.string().trim().max(20).optional().default(''),
  pincode: z.string().regex(/^\d{6}$/),
  isDefault: z.boolean().default(false),
})

router.get('/', requireAuth, allowRoles('customer'), async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 }).lean()
    res.json({ addresses })
  } catch (error) { next(error) }
})

router.post('/', requireAuth, allowRoles('customer'), validate(addressSchema), async (req, res, next) => {
  try {
    const values = req.validatedBody
    if (values.isDefault) await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } })
    const isDefault = values.isDefault || !(await Address.exists({ user: req.user._id }))
    const address = await Address.create({ ...values, isDefault, user: req.user._id })
    res.status(201).json({ address })
  } catch (error) { next(error) }
})

module.exports = router
