const jwt = require('jsonwebtoken')
const { User } = require('../models')

const accessSecret = () => process.env.JWT_ACCESS_SECRET || 'local-access-secret-change-before-deploy'

async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ error: 'Sign in to continue' })
  try {
    const payload = jwt.verify(token, accessSecret(), { issuer: 'aquadash' })
    const user = await User.findById(payload.sub).select('_id phone role isActive')
    if (!user || !user.isActive) return res.status(401).json({ error: 'Account is unavailable' })
    req.user = user
    return next()
  } catch {
    return res.status(401).json({ error: 'Session expired. Please sign in again.' })
  }
}

const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: 'You do not have access to this resource' })
  return next()
}

module.exports = { requireAuth, allowRoles, accessSecret }
