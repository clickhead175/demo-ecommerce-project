import React, { createContext, useEffect, useState } from 'react'

export const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem('cart')
      setCart(raw ? JSON.parse(raw) : [])
    } catch (e) {
      setCart([])
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(cart))
    } catch (e) {
      console.error('Failed to persist cart', e)
    }
  }, [cart])

  function addItem(product, qty = 1) {
    setCart(prev => {
      const idx = prev.findIndex(i => String(i.productId) === String(product.id))
      if (idx >= 0) {
        const copy = [...prev]
        copy[idx] = { ...copy[idx], qty: (copy[idx].qty || 0) + qty }
        return copy
      }
  return [...prev, { productId: product.id, title: product.title, price: product.price, qty, image: product.image }]
    })
  }

  function removeItem(productId) {
    setCart(prev => prev.filter(i => String(i.productId) !== String(productId)))
  }

  function updateQty(productId, qty) {
    setCart(prev => prev.map(i => String(i.productId) === String(productId) ? { ...i, qty } : i))
  }

  function clearCart() {
    setCart([])
  }

  return (
    <CartContext.Provider value={{ cart, addItem, removeItem, updateQty, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}
