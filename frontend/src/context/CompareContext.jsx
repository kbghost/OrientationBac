import React, { createContext, useContext, useEffect, useState } from 'react'

const CompareContext = createContext(null)
const MAX_COMPARE = 3

export function CompareProvider({ children }) {
  const [compareIds, setCompareIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ob_compare') || '[]') } catch { return [] }
  })

  useEffect(() => {
    localStorage.setItem('ob_compare', JSON.stringify(compareIds))
  }, [compareIds])

  const toggleCompare = (id) => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id)
      if (prev.length >= MAX_COMPARE) return prev
      return [...prev, id]
    })
  }

  const clearCompare = () => setCompareIds([])

  return (
    <CompareContext.Provider value={{ compareIds, toggleCompare, clearCompare, maxCompare: MAX_COMPARE }}>
      {children}
    </CompareContext.Provider>
  )
}

export const useCompare = () => useContext(CompareContext)
