import React, { createContext, useEffect, useMemo, useState } from 'react'

export const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]) // array of product ids

  useEffect(() => {
    try {
      const raw = localStorage.getItem('favorites')
      setFavorites(raw ? JSON.parse(raw) : [])
    } catch (e) { setFavorites([]) }
  }, [])

  useEffect(() => {
    try { localStorage.setItem('favorites', JSON.stringify(favorites)) } catch (e) {}
  }, [favorites])

  const toggleFavorite = (productId) => {
    setFavorites(prev => prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId])
  }

  const isFavorite = (productId) => favorites.includes(productId)

  const value = useMemo(() => ({ favorites, toggleFavorite, isFavorite }), [favorites])

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  )
}


