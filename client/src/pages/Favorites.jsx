import React, { useContext, useEffect, useState } from 'react'
import { FavoritesContext } from '../context/FavoritesContext'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { API_BASE } from '../config'

export default function Favorites() {
  const { favorites } = useContext(FavoritesContext)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    axios.get(`${API_BASE}/api/products?limit=1000`)
      .then(res => {
        const data = res.data
        const list = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : [])
        const favs = list.filter(p => favorites.includes(p.id))
        if (mounted) setItems(favs)
      })
      .catch(() => setItems([]))
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [favorites])

  if (loading) {
    return (
      <div className="grid">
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
    )
  }

  if (!items || items.length === 0) return <p>No favorites yet.</p>

  return (
    <div>
      <h2>Your Favorites</h2>
      <div className="grid">
        {items.map(p => (
          <div key={p.id} className="card small">
            <Link to={`/product/${p.id}`}>
              <div className="card-top"><img src={p.image} alt={p.title} /></div>
              <div className="card-body">
                <div className="line-clamp-2">{p.title}</div>
                <div className="price">${(p.price||0).toFixed(2)}</div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}


