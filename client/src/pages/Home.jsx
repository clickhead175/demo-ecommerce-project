import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useContext } from 'react'
import { CartContext } from '../context/CartContext'
import { FaStar } from 'react-icons/fa'
import axios from 'axios'
import fallbackProducts from '../data/products.json'
import { API_BASE } from '../config'
import { motion } from 'framer-motion'
import { FavoritesContext } from '../context/FavoritesContext'

export default function Home() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [total, setTotal] = useState(0)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const q = params.get('q') || ''
      if (q) setQuery(q)
    } catch (e) {}
  }, [])

  const [sort, setSort] = useState('default')

  // safe category param
  let rawCategory = ''
  try {
    const params = new URLSearchParams(window.location.search)
    rawCategory = params.get('cat') || ''
  } catch (e) { rawCategory = '' }
  // Treat "all" as no filter to avoid empty results
  const categoryFilter = rawCategory && rawCategory !== 'all' ? rawCategory : ''

  // simple client-side pagination
  const [page, setPage] = useState(1)
  const pageSize = 8

  useEffect(() => {
    let mounted = true
    setLoading(true)
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (categoryFilter) params.set('cat', categoryFilter)
    if (sort && sort !== 'default') params.set('sort', sort)
    params.set('page', String(page))
    params.set('limit', String(pageSize))
    axios.get(`${API_BASE}/api/products?${params.toString()}`)
      .then(res => {
        const data = res.data
        const items = Array.isArray(data.items) ? data.items : (Array.isArray(data) ? data : [])
        if (mounted) {
          setProducts(items)
          setTotal(Number.isFinite(data.total) ? data.total : items.length)
          setError(null)
          const t = Number.isFinite(data.total) ? data.total : items.length
          const maxPages = Math.max(1, Math.ceil(t / pageSize))
          if (page > maxPages) setPage(1)
        }
      })
      .catch(err => {
        console.warn('API fetch failed — using fallback local data', err && err.message)
        if (mounted) {
          setProducts(fallbackProducts)
          setTotal(fallbackProducts.length)
          setError('Using offline demo data')
        }
      })
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [query, categoryFilter, sort, page])

  const filtered = products
    .filter(p => (!query || p.title.toLowerCase().includes(query.toLowerCase())) && (!categoryFilter || (p.category && p.category === categoryFilter)))
    .slice()
    .sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'rating') return (b.rating||0) - (a.rating||0)
      return 0
    })

  const totalPages = Math.max(1, Math.ceil((total || filtered.length) / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginated = error ?
    filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize) :
    products

  // reset page when filters change
  useEffect(() => {
    setPage(1)
  }, [query, sort, categoryFilter])

  const { addItem } = useContext(CartContext)
  const { toggleFavorite, isFavorite } = useContext(FavoritesContext)
  const [recent, setRecent] = useState([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem('recently_viewed')
      setRecent(raw ? JSON.parse(raw) : [])
    } catch (e) {
      setRecent([])
    }
  }, [])

  return (
    <div>
      <section className="hero">
        <div className="container">
          <h2>Discover quality products</h2>
          <p>Realistic demo store for portfolio — polished UI and interactions.</p>
        </div>
      </section>

      <div className="container controls">
        <input placeholder="Search products…" value={query} onChange={e => setQuery(e.target.value)} />
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="default">Sort</option>
          <option value="price-asc">Price: Low → High</option>
          <option value="price-desc">Price: High → Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <div className="container">
        {loading && (
          <div className="grid">
            {Array.from({length:8}).map((_,i)=>(
              <div key={i} className="card">
                <div className="skeleton skeleton-img"/>
                <div className="card-body">
                  <div className="skeleton skeleton-line" style={{width:'80%'}}/>
                  <div className="skeleton skeleton-line" style={{width:'40%'}}/>
                </div>
              </div>
            ))}
          </div>
        )}
        {recent && recent.length > 0 && (
          <section style={{marginBottom:'1rem'}}>
            <h3>Recently viewed</h3>
            <div className="grid" style={{gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))'}}>
              {recent.map(rv => (
                <div key={rv.id} className="card small">
                  <Link to={`/product/${rv.id}`}>
                    <img src={rv.image} alt={rv.title} />
                    <div className="card-body">
                      <div className="line-clamp-2">{rv.title}</div>
                      <div className="price">${(rv.price||0).toFixed(2)}</div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}
        {loading && <p>Loading products…</p>}
        {error && <div className="offline-banner">{error} — showing demo data</div>}
        {!loading && filtered.length === 0 && (
          <div className="empty-state">
            <h3>No products found</h3>
            <p>Try clearing filters or searching for something else.</p>
          </div>
        )}
        {!loading && filtered.length > 0 && (
          <div className="grid">
            {paginated.map((p, i) => (
              <motion.div key={p.id}
                className="card"
                initial={{ opacity: 0, y: 10 }}
                whileHover={{ scale: 1.01 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                  <div className="card-top">
                    <Link to={`/product/${p.id}`}>
                      <img src={p.image} alt={p.title} onError={e => { e.currentTarget.src = 'https://via.placeholder.com/600x400?text=Product'; }} />
                    </Link>
                  </div>
                  <div className="card-body">
                    <h3><Link to={`/product/${p.id}`}>{p.title}</Link></h3>
                    <p className="muted">{p.rating ? `${p.rating} ★` : ''}</p>
                    <p className="price">${(p.price||0).toFixed(2)}</p>
                    <div className="card-actions">
                      <button className="btn" onClick={() => addItem(p, 1)}>Add to cart</button>
                      <button className="icon-btn" onClick={() => toggleFavorite(p.id)} aria-label="Toggle favorite">{isFavorite(p.id) ? '♥' : '♡'}</button>
                      {typeof p.countInStock !== 'undefined' && (
                        <span className="badge" style={{marginLeft:'.5rem'}}>{p.countInStock>0? 'In stock' : 'Out of stock'}</span>
                      )}
                    </div>
                  </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      {!loading && filtered.length > 0 && (
        <div className="container pagination" style={{display:'flex',justifyContent:'center',gap:'.5rem',marginTop:'1rem'}}>
          <button className="icon-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Prev</button>
          <span style={{alignSelf:'center'}}>Page {currentPage} / {totalPages}</span>
          <button className="icon-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next</button>
        </div>
      )}
    </div>
  )
}
