function calculateOrderTotals(items, emptyCansToReturn) {
  const itemTotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const canCount = items.filter((item) => item.deposit > 0).reduce((sum, item) => sum + item.quantity, 0)
  if (emptyCansToReturn > canCount) return { error: 'Returned cans cannot exceed the number of cans in this order' }
  const depositTotal = Math.max(0, canCount - emptyCansToReturn) * 200
  const deliveryFee = itemTotal >= 299 ? 0 : 25
  return { itemTotal, depositTotal, deliveryFee, total: itemTotal + depositTotal + deliveryFee }
}

module.exports = { calculateOrderTotals }
