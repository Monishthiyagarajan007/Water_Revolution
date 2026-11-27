const path = require('node:path')
require('dotenv').config({ path: path.resolve(__dirname, '../.env.development.local') })
require('dotenv').config({ path: path.resolve(__dirname, '.env') })
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const mongoose = require('mongoose')
const authRoutes = require('./routes/auth')
const { router: catalogRoutes } = require('./routes/catalog')
const addressRoutes = require('./routes/addresses')
const ledgerRoutes = require('./routes/ledger')

const app = express()
const port = Number(process.env.API_PORT || 4000)
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim())
app.disable('x-powered-by')
app.use(helmet())
app.use(cors({ origin: allowedOrigins, credentials: true }))
app.use(express.json({ limit: '32kb' }))
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false }), authRoutes)
app.use('/api', catalogRoutes)
app.use('/api/addresses', addressRoutes)
app.use('/api/can-ledger', ledgerRoutes)
app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }))
app.use((err, _req, res, _next) => {
  const isDbUnavailable =
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoNotConnectedError' ||
    /buffering timed out|not connected/i.test(err.message || '')
  if (isDbUnavailable) {
    console.error('[api] database unavailable:', err.stack || err.message)
    return res.status(503).json({ error: 'Database not connected. Check MONGODB_URI.' })
  }
  const status = Number(err.status || err.statusCode) || 500
  if (status >= 500) console.error('[api] request failed:', err.stack || err.message)
  return res.status(status).json({ error: status >= 500 ? 'Something went wrong. Please try again.' : err.message })
})

app.listen(port, '0.0.0.0', () => console.log(`[api] AquaSwift API listening on ${port}`))
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
    .then(() => console.log('[api] MongoDB connected'))
    .catch((error) => console.error('[api] MongoDB unavailable; API is running but database routes need a connection:', error.message))
} else {
  console.warn('[api] MONGODB_URI is not configured; add it to server/.env')
}
