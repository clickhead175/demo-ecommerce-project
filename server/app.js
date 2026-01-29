const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const helmet = require('helmet')
const morgan = require('morgan')

const app = express()
app.use(helmet())
app.use(morgan('dev'))
app.use(cors())
app.use(express.json())

const DATA_FILE = path.join(__dirname, 'data', 'products.json')

function readProducts() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8')
    return JSON.parse(raw)
  } catch (e) {
  console.error('Failed to read products.json:', e && e.message)
  return []
  }
}

app.get('/api/products', (req, res) => {
  const products = readProducts()
  const q = (req.query.q || '').toString().toLowerCase()
  const cat = (req.query.cat || '').toString()
  const sort = (req.query.sort || '').toString()
  const page = Math.max(1, parseInt(req.query.page || '1', 10))
  const limit = Math.max(1, Math.min(50, parseInt(req.query.limit || '100', 10)))

  let list = products
  if (q) list = list.filter(p => p.title.toLowerCase().includes(q))
  if (cat && cat !== 'all') list = list.filter(p => p.category === cat)
  if (sort === 'price-asc') list = list.slice().sort((a,b)=>a.price-b.price)
  if (sort === 'price-desc') list = list.slice().sort((a,b)=>b.price-a.price)
  if (sort === 'rating') list = list.slice().sort((a,b)=>(b.rating||0)-(a.rating||0))

  const total = list.length
  const start = (page - 1) * limit
  const end = start + limit
  const items = list.slice(start, end)
  res.json({ items, total, page, limit })
})

app.get('/api/products/:id', (req, res) => {
  const products = readProducts()
  const p = products.find(x => String(x.id) === String(req.params.id))
  if (!p) return res.status(404).json({ message: 'Product not found' })
  res.json(p)
})

app.post('/api/orders', (req, res) => {
  const order = req.body
  if (!order || !order.items || !Array.isArray(order.items)) {
    return res.status(400).json({ message: 'Invalid order payload' })
  }
  const products = readProducts()
  let total = 0
  order.items.forEach(item => {
    const prod = products.find(p => String(p.id) === String(item.productId))
    if (prod) total += prod.price * (item.qty || 1)
  })
  const created = {
    id: 'ORD-' + Date.now(),
    total,
    items: order.items,
    createdAt: new Date().toISOString()
  }
  res.status(201).json(created)
})

// basic error handler
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
})

module.exports = app
