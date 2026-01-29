import React, { useContext } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import { motion } from 'framer-motion'
import FeaturedRow from '../components/FeaturedRow'

export default function Cart() {
  const { cart, updateQty, removeItem, clearCart } = useContext(CartContext)
  const navigate = useNavigate()

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)

  if (!cart || cart.length === 0) return (
    <div>
      <h2>Your cart is empty</h2>
      <p><Link to="/">Continue shopping</Link></p>
    </div>
  )

  return (
    <div>
      <h2>Your Cart</h2>
      <ul className="cart-list">
        {cart.map(item => (
          <motion.li key={item.productId} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="cart-row">
              <div style={{width:64,height:64,flex:'0 0 64px'}}>
                <img src={item.image || 'https://via.placeholder.com/64?text=Product'} alt={item.title} onError={e => { e.currentTarget.src = 'https://via.placeholder.com/64?text=Product' }} style={{width:64,height:64,objectFit:'cover',borderRadius:8}} />
              </div>
              <div className="cart-title">{item.title}</div>
              <div className="cart-controls">
                <input type="number" min={1} value={item.qty} onChange={e => updateQty(item.productId, Math.max(1, Number(e.target.value || 1)))} />
                <button onClick={() => removeItem(item.productId)}>Remove</button>
              </div>
              <div className="cart-price">${(item.price * item.qty).toFixed(2)}</div>
            </div>
          </motion.li>
        ))}
      </ul>
      <p className="price">Total: ${total.toFixed(2)}</p>
      <div className="actions">
        <button className="btn" onClick={() => navigate('/checkout')}>Proceed to Checkout</button>
        <button className="icon-btn" onClick={clearCart}>Clear</button>
      </div>
      <FeaturedRow title="Recommended for you"/>
    </div>
  )
}
