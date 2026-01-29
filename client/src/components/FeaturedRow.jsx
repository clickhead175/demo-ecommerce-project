import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { API_BASE } from '../config'
import { motion } from 'framer-motion'

export default function FeaturedRow({ title = 'You might also like' }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let mounted = true
    setLoading(true)
    axios.get(`${API_BASE}/api/products?limit=8&sort=rating`)
      .then(res => {
        const data = res.data
        const list = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : [])
        if (mounted) setItems(list)
      })
      .catch(() => setItems([]))
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [])
  if (loading) {
    return (
      <section style={{marginTop:'2rem'}}>
        <h3>{title}</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))'}}>
          {Array.from({length:8}).map((_,i)=> (
            <div key={i} className="card">
              <div className="skeleton skeleton-img"/>
              <div className="card-body">
                <div className="skeleton skeleton-line" style={{width:'80%'}}/>
                <div className="skeleton skeleton-line" style={{width:'40%'}}/>
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }
  if (!items || items.length === 0) return null
  return (
    <section style={{marginTop:'2rem'}}>
      <h3>{title}</h3>
      <div className="grid" style={{gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))'}}>
        {items.map((p, i) => (
          <motion.div key={p.id} className="card small" initial={{ opacity: 0, y: 8 }} whileHover={{ scale: 1.02 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Link to={`/product/${p.id}`}>
              <div className="card-top"><img src={p.image} alt={p.title} onError={e => { e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Product'; }} /></div>
              <div className="card-body">
                <div className="line-clamp-2">{p.title}</div>
                <div className="price">${(p.price||0).toFixed(2)}</div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}


