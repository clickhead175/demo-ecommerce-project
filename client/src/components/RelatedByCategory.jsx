import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { API_BASE } from '../config'
import fallbackProducts from '../data/products.json'
import { motion } from 'framer-motion'

export default function RelatedByCategory({ category, excludeId, title = 'Related products' }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      if (!category) { setItems([]); setLoading(false); return }
      setLoading(true)
      try {
        const res = await axios.get(`${API_BASE}/api/products?cat=${encodeURIComponent(category)}&limit=8&sort=rating`)
        const data = res.data
        const list = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : [])
        let filtered = list.filter(p => String(p.id) !== String(excludeId))
        if (filtered.length === 0) {
          // fallback: top-rated products if no related found
          const res2 = await axios.get(`${API_BASE}/api/products?limit=8&sort=rating`)
          const d2 = res2.data
          const l2 = Array.isArray(d2?.items) ? d2.items : (Array.isArray(d2) ? d2 : [])
          filtered = l2.filter(p => String(p.id) !== String(excludeId))
        }
        if (mounted) setItems(filtered)
      } catch (e) {
        // offline fallback to bundled data
        const fromLocal = fallbackProducts.filter(p => (!category || p.category === category) && String(p.id) !== String(excludeId)).slice(0,8)
        if (mounted) setItems(fromLocal)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [category, excludeId])

  return (
    <section style={{marginTop:'2rem'}}>
      <h3>{title}</h3>
      {loading ? (
        <div className="grid" style={{gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))'}}>
          {Array.from({length:6}).map((_,i)=> (
            <div key={i} className="card">
              <div className="skeleton skeleton-img"/>
              <div className="card-body">
                <div className="skeleton skeleton-line" style={{width:'80%'}}/>
                <div className="skeleton skeleton-line" style={{width:'40%'}}/>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid" style={{gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))'}}>
          {items.map((p, i) => (
            <motion.div key={p.id} className="card small" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} whileHover={{ scale: 1.02 }} transition={{ delay: i * 0.04 }}>
              <Link to={`/product/${p.id}`}>
                <div className="card-top"><img src={p.image} alt={p.title} onError={e => { e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Product' }} /></div>
                <div className="card-body">
                  <div className="line-clamp-2">{p.title}</div>
                  <div className="price">${(p.price||0).toFixed(2)}</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  )
}


