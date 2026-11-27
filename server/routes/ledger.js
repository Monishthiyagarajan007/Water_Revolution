const express = require('express')
const { requireAuth, allowRoles } = require('../middleware/auth')
const { getMyLedger } = require('../controllers/ledgerController')

const router = express.Router()
router.get('/mine', requireAuth, allowRoles('customer'), getMyLedger)
module.exports = router
