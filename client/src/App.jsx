import React, { useState, useEffect, useContext } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import { CartContext } from './context/CartContext'
import { FaShoppingCart, FaSun, FaHeart } from 'react-icons/fa'
import Favorites from './pages/Favorites'

function ErrorBoundary({ children }) {
  const [error, setError] = useState(null)
  if (error) {
    return (
      <div className="container">
        <h2>Something went wrong</h2>
        <p className="error">{String(error)}</p>
        <button className="btn" onClick={() => window.location.reload()}>Reload</button>
      </div>
    )
  }
  return (
    <React.Suspense fallback={<div className="container">Loading…</div>}>
      <ErrorCatcher onError={setError}>{children}</ErrorCatcher>
    </React.Suspense>
  )
}

function ErrorCatcher({ children, onError }) {
  const [_, setTick] = useState(0)
  useEffect(() => {
    const handler = (e) => { onError(e?.reason || e?.error || e?.message || 'Unknown error') }
    window.addEventListener('error', handler)
    window.addEventListener('unhandledrejection', handler)
    return () => {
      window.removeEventListener('error', handler)
      window.removeEventListener('unhandledrejection', handler)
    }
  }, [onError])
  return children
}

export default function App() {
  const { cart } = useContext(CartContext)
  const navigate = useNavigate()
  const [cat, setCat] = useState('all')
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <div className="header-left">
            <h1><Link to="/">Aurora Market</Link></h1>  
          </div>
          <div className="header-right">
            <form onSubmit={e => { e.preventDefault(); const q = e.target.search.value; navigate('/?q=' + encodeURIComponent(q)) }}>
              <input name="search" className="search-small" placeholder="Search…" />
            </form>
            <select value={cat} onChange={e=>{ const v = e.target.value; setCat(v); if (v === 'all') navigate('/'); else navigate('/?cat='+encodeURIComponent(v)) }}>
              <option value="all">All</option>
              <option value="Audio">Audio</option>
              <option value="Wearables">Wearables</option>
              <option value="Home">Home</option>
              <option value="Peripherals">Peripherals</option>
              <option value="Travel">Travel</option>
            </select>
            <nav>
              <Link to="/cart" className="cart-link"><FaShoppingCart/> <span className="cart-count">{cart.reduce((s,i)=>s+(i.qty||0),0)}</span></Link>
              <Link to="/favorites" className="cart-link" style={{marginLeft:'.5rem'}}><FaHeart/></Link>
            </nav>
            <button className="icon-btn" onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}>
              <FaSun/>
            </button>
          </div>
        </div>
      </header>
      <main className="container">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
          <Route path="/favorites" element={<Favorites />} />
          </Routes>
        </ErrorBoundary>
      </main>
      <footer className="footer container">Demo portfolio project — not for production</footer>
    </div>
  )
}
