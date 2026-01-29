import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { motion } from 'framer-motion'
import { API_BASE } from '../config'
import { useContext } from 'react'
import { CartContext } from '../context/CartContext'
import { FaStar } from 'react-icons/fa'
import fallbackProducts from '../data/products.json'
import FeaturedRow from '../components/FeaturedRow'
import RelatedByCategory from '../components/RelatedByCategory'

export default function Product() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const navigate = useNavigate()
  const [viewed, setViewed] = useState(false)

  useEffect(() => {
    let mounted = true
    const productId = Number(id)
    setError(false)
    setLoading(true)
    axios.get(`${API_BASE}/api/products/${productId}`)
      .then(res => { if (mounted) { setProduct(res.data); setError(false) } })
      .catch(async () => {
        try {
          const listRes = await axios.get(`${API_BASE}/api/products?limit=1000`)
          const data = listRes.data
          const items = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : [])
          const foundApi = items.find(p => Number(p.id) === productId)
          if (mounted && foundApi) { setProduct(foundApi); setError(false); return }
        } catch (e) {}
        const found = fallbackProducts.find(p => Number(p.id) === productId)
        if (mounted && found) { setProduct(found); setError(false) }
        else if (mounted) setError(true)
      })
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [id])

  if (loading) return (
    <div className="product-detail">
      <div className="product-media"><div className="skeleton skeleton-img"/></div>
      <div className="product-info">
        <div className="skeleton skeleton-line" style={{width:'60%',height:24}}/>
        <div className="skeleton skeleton-line" style={{width:'40%'}}/>
        <div className="skeleton skeleton-line" style={{width:'90%'}}/>
        <div className="skeleton skeleton-line" style={{width:'50%'}}/>
      </div>
    </div>
  )
  if (error || !product) return <p className="error">Product not found or failed to load.</p>

  const { addItem } = useContext(CartContext)

  // record recently viewed once per load
  if (!viewed && product) {
    try {
      const key = 'recently_viewed'
      const raw = localStorage.getItem(key)
      let list = raw ? JSON.parse(raw) : []
      list = list.filter(p => String(p.id) !== String(product.id))
      list.unshift({ id: product.id, title: product.title, image: product.image, price: product.price })
      if (list.length > 12) list = list.slice(0, 12)
      localStorage.setItem(key, JSON.stringify(list))
      setViewed(true)
    } catch (e) {}
  }

  return (
    <>
      <motion.div className="product-detail" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="product-media"><img src={product.image} alt={product.title} onError={e => { e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Product'; }} /></div>
        <div className="product-info">
          <h2>{product.title}</h2>
          <p className="muted">{product.rating ? <><FaStar style={{color:'#f6b11b'}}/> {product.rating}</> : ''}</p>
          <p>{product.description}</p>
          <p className="price">${(product.price || 0).toFixed(2)}</p>
          <div className="actions">
            <button className="btn" onClick={() => { addItem(product,1); navigate('/cart') }}>Add to cart</button>
            {typeof product.countInStock !== 'undefined' && (
              <span className="badge" style={{marginLeft:'0.6rem'}}>{product.countInStock>0? 'In stock' : 'Out of stock'}</span>
            )}
          </div>
        </div>
      </motion.div>
      <RelatedByCategory category={product.category} excludeId={product.id} title="Related products"/>
      <FeaturedRow title="You might also like"/>
    </>
  )
}
