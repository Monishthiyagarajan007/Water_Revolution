const mongoose = require('mongoose')
const { Product } = require('../models')

const fallbackCatalog = [
  { id: 'can20', name: '20L water can', description: 'Mineral water · reusable can', price: 40, deposit: 200, size: '20L', category: 'can', stock: 100 },
  { id: 'pump20', name: '20L can + pump', description: 'Can with an easy-fit dispenser', price: 179, deposit: 200, size: '20L', category: 'can', stock: 100 },
  { id: 'pack5', name: '5L water pack', description: 'Pure drinking water · 4 bottles', price: 100, deposit: 0, size: '5L', category: 'pack', stock: 100 },
  { id: 'case1', name: '1L bottle case', description: 'Pack of 12 · on-the-go', price: 180, deposit: 0, size: '12 × 1L', category: 'case', stock: 100 },
]

async function getActiveProducts() {
  if (mongoose.connection.readyState !== 1) return fallbackCatalog
  const products = await Product.find({ isActive: true }).lean()
  return products.length ? products : fallbackCatalog
}

async function getProductsBySlugs(slugs) {
  return Product.find({ slug: { $in: slugs }, isActive: true })
}

module.exports = { fallbackCatalog, getActiveProducts, getProductsBySlugs }
