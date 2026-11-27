const { CanLedger } = require('../models')

async function getMyLedger(req, res, next) {
  try {
    const ledger = await CanLedger.findOne({ customer: req.user._id }).lean()
    return res.json({ ledger: ledger || { cansHeld: 0, depositPaid: 0, cansReturned: 0, history: [] } })
  } catch (error) { return next(error) }
}

module.exports = { getMyLedger }
