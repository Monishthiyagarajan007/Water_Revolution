const crypto = require('node:crypto')
const express = require('express')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const { z } = require('zod')
const { User } = require('../models')
const { validate } = require('../middleware/validate')
const { accessSecret } = require('../middleware/auth')

const router = express.Router()
const otpCodes = new Map()
const sendOtpSchema = z.object({ phone: z.string().regex(/^\+?\d{10,15}$/).transform((value) => value.replace(/^\+/, '')) })
const verifyOtpSchema = sendOtpSchema.extend({ otp: z.string().length(6) })
const refreshSchema = z.object({ refreshToken: z.string().min(20) })
const refreshSecret = () => process.env.JWT_REFRESH_SECRET || 'local-refresh-secret-change-before-deploy'
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')
const signAccess = (user) => jwt.sign({ role: user.role }, accessSecret(), { subject: user.id, issuer: 'aquadash', expiresIn: '15m' })
const signRefresh = (user) => jwt.sign({ role: user.role, type: 'refresh' }, refreshSecret(), { subject: user.id, issuer: 'aquadash', expiresIn: '30d' })
const safeUser = (user) => ({ id: user.id, phone: user.phone, name: user.name, role: user.role })

function ensureDbConnected(res, routeName) {
  if (mongoose.connection.readyState === 1) return true
  console.error(`[auth] ${routeName} failed: MongoDB is not connected (readyState=${mongoose.connection.readyState}). Check MONGODB_URI in server/.env.`)
  res.status(503).json({ error: 'Database not connected. Check MONGODB_URI.' })
  return false
}

router.post('/send-otp', validate(sendOtpSchema), (req, res) => {
  const { phone } = req.validatedBody
  otpCodes.set(phone, { value: process.env.NODE_ENV === 'production' ? crypto.randomInt(100000, 1000000).toString() : '123456', expiresAt: Date.now() + 5 * 60 * 1000 })
  res.json({ message: 'OTP sent', expiresIn: 300, ...(process.env.NODE_ENV !== 'production' ? { demoOtp: '123456' } : {}) })
})

router.post('/verify-otp', validate(verifyOtpSchema), async (req, res, next) => {
  try {
    const { phone, otp } = req.validatedBody
    const pending = otpCodes.get(phone)
    if (!pending || pending.expiresAt < Date.now()) {
      if (pending) otpCodes.delete(phone)
      return res.status(400).json({ error: 'OTP has expired. Please request a new code.' })
    }
    const expected = process.env.NODE_ENV === 'production' ? pending.value : '123456'
    if (otp !== expected) {
      return res.status(400).json({ error: 'Incorrect OTP. Please try again.' })
    }
    if (!ensureDbConnected(res, 'POST /api/auth/verify-otp')) return undefined

    const user = await User.findOneAndUpdate(
      { phone },
      { $setOnInsert: { phone, role: 'customer' } },
      { upsert: true, returnDocument: 'after', runValidators: true },
    )
    const accessToken = signAccess(user)
    const refreshToken = signRefresh(user)
    user.refreshTokenHash = hashToken(refreshToken)
    await user.save()
    otpCodes.delete(phone)
    return res.json({ user: safeUser(user), accessToken, refreshToken, expiresIn: 900 })
  } catch (error) {
    console.error('[auth] verify-otp error:', error.stack || error.message)
    return next(error)
  }
})

router.post('/refresh', validate(refreshSchema), async (req, res) => {
  if (!ensureDbConnected(res, 'POST /api/auth/refresh')) return undefined
  try {
    const { refreshToken } = req.validatedBody
    const payload = jwt.verify(refreshToken, refreshSecret(), { issuer: 'aquadash' })
    if (payload.type !== 'refresh') return res.status(401).json({ error: 'Invalid refresh token' })
    const user = await User.findById(payload.sub).select('+refreshTokenHash')
    const candidate = Buffer.from(hashToken(refreshToken))
    const saved = Buffer.from(user?.refreshTokenHash || '')
    if (!user || saved.length !== candidate.length || !crypto.timingSafeEqual(candidate, saved)) return res.status(401).json({ error: 'Session expired. Please sign in again.' })
    const nextRefreshToken = signRefresh(user)
    user.refreshTokenHash = hashToken(nextRefreshToken)
    await user.save()
    return res.json({ user: safeUser(user), accessToken: signAccess(user), refreshToken: nextRefreshToken, expiresIn: 900 })
  } catch (error) {
    console.error('[auth] refresh error:', error.message)
    return res.status(401).json({ error: 'Session expired. Please sign in again.' })
  }
})

router.post('/logout', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.status(204).end()
    const parsed = refreshSchema.safeParse(req.body)
    if (parsed.success) {
      const payload = jwt.verify(parsed.data.refreshToken, refreshSecret(), { issuer: 'aquadash' })
      await User.findByIdAndUpdate(payload.sub, { $unset: { refreshTokenHash: 1 } })
    }
    return res.status(204).end()
  } catch (error) { return next(error) }
})

module.exports = router
