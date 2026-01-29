import React, { useState, useContext } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { motion } from 'framer-motion'
import { API_BASE } from '../config'
import FeaturedRow from '../components/FeaturedRow'

export default function Checkout() {
  const [status, setStatus] = useState(null)
  const navigate = useNavigate()
  const { cart, clearCart } = useContext(CartContext)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [placing, setPlacing] = useState(false)

  async function placeOrder() {
    if (!cart || cart.length === 0) return
    if (!name || !email) {
      setStatus({ ok: false, message: 'Please provide name and email' })
      return
    }
    setPlacing(true)
    try {
      const res = await axios.post(`${API_BASE}/api/orders`, { items: cart, customer: { name, email } })
      setStatus({ ok: true, order: res.data })
      clearCart()
    } catch (e) {
      // if offline or API fails, create a local fake order so demo works
      const fake = { id: 'LOCAL-' + Date.now(), total: cart.reduce((s,i)=>s+(i.price*i.qty),0), items: cart, customer: { name, email } }
      setStatus({ ok: true, order: fake, offline: true })
      clearCart()
    } finally {
      setPlacing(false)
    }
  }

  if (status && status.ok) {
    return (
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="container">
        <div className="product-detail" style={{alignItems:'center'}}>
          <div style={{flex:1}}>
            <h2>Thank you, {status.order.customer?.name || 'customer'} 🎉</h2>
            <p>Order id: <strong>{status.order.id}</strong></p>
            <p>Total: <strong>${status.order.total.toFixed(2)}</strong></p>
            {status.offline && <p className="offline-banner">You are offline — order saved locally for demo.</p>}
            <div style={{marginTop:'1rem'}}>
              <button className="btn" onClick={() => navigate('/')}>Back to store</button>
            </div>
          </div>
        </div>
        <FeaturedRow title="Top picks for you"/>
      </motion.div>
    )
  }

  return (
    <div className="container">
      <h2>Checkout</h2>
      <p>This is a demo checkout — no payments taken. Provide a name and email to proceed.</p>
      <div style={{maxWidth:480}}>
        <label>Name</label>
        <input className='nameinput' value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" />
        <label>Email</label>
        <input className='emailinput' value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" />
        <div style={{marginTop:'.75rem',display:'flex',gap:'.5rem'}}>
          <button className="btn" onClick={placeOrder} disabled={placing}>{placing ? 'Placing…' : 'Place Order'}</button>
          <button onClick={() => navigate('/cart')} className="icon-btn">Back to cart</button>
        </div>
        {status && !status.ok && <p className="error">{status.message || 'Failed to place order'}</p>}
      </div>
      <FeaturedRow title="Popular products"/>
    </div>
  )
}
