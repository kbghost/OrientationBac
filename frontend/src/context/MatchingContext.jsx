import React, { createContext, useContext, useState } from 'react'
import { isSeriesLettres } from '../data/bacSeries.js'

const MatchingContext = createContext(null)

export function MatchingProvider({ children }) {
  const [serie, setSerie] = useState(null)
  const [lv1, setLv1] = useState('')
  const [lv2, setLv2] = useState('')
  const [notes, setNotes] = useState({})
  const [passion, setPassion] = useState('')
  const [reveDetail, setReveDetail] = useState('')
  const [isPaid, setIsPaid] = useState(false)
  const [resultats, setResultats] = useState(null)

  const handleSetSerie = (val) => {
    setSerie(val)
    if (!isSeriesLettres(val)) {
      setLv1('')
      setLv2('')
    }
  }

  const handleSetLv1 = (val) => {
    setLv1(val)
    if (val && val === lv2) {
      setLv2('') // Réinitialiser LV2 si la même langue est sélectionnée en LV1
    }
  }

  const reset = () => {
    setSerie(null)
    setLv1('')
    setLv2('')
    setNotes({})
    setPassion('')
    setReveDetail('')
    setIsPaid(false)
    setResultats(null)
  }

  return (
    <MatchingContext.Provider
      value={{
        serie, setSerie: handleSetSerie,
        lv1, setLv1: handleSetLv1,
        lv2, setLv2,
        notes, setNotes,
        passion, setPassion,
        reveDetail, setReveDetail,
        isPaid, setIsPaid,
        resultats, setResultats,
        reset,
      }}
    >
      {children}
    </MatchingContext.Provider>
  )
}

export const useMatching = () => useContext(MatchingContext)
