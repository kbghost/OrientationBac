import React, { createContext, useContext, useEffect, useState } from 'react'
import { isSeriesLettres } from '../data/bacSeries.js'

const SimulationContext = createContext(null)

export function SimulationProvider({ children }) {
  const [selectionFilieres, setSelectionFilieres] = useState([null, null, null])
  const [notes, setNotes] = useState({})
  const [serie, setSerie] = useState(null)
  const [lv1, setLv1] = useState('')
  const [lv2, setLv2] = useState('')
  const [resultats, setResultats] = useState(null)
  const [historique, setHistorique] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ob_historique') || '[]') } catch { return [] }
  })

  useEffect(() => {
    localStorage.setItem('ob_historique', JSON.stringify(historique))
  }, [historique])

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
      setLv2('') // Réinitialiser LV2 si la même langue est choisie pour LV1
    }
  }

  const reset = () => {
    setSelectionFilieres([null, null, null])
    setNotes({})
    setLv1('')
    setLv2('')
    setResultats(null)
  }

  const enregistrerDansHistorique = (entry) => {
    setHistorique(h => {
      const derniere = h[0]
      const signatureNouvelle = JSON.stringify({ type: entry.type, serie: entry.serie, filieres: entry.filieres })
      const signatureDerniere = derniere ? JSON.stringify({ type: derniere.type, serie: derniere.serie, filieres: derniere.filieres }) : null
      if (signatureNouvelle === signatureDerniere) return h
      return [{ id: Date.now(), date: new Date().toISOString(), type: entry.type || 'simulation', ...entry }, ...h].slice(0, 20)
    })
  }

  const supprimerHistorique = (id) => setHistorique(h => h.filter(e => e.id !== id))

  return (
    <SimulationContext.Provider
      value={{
        serie, setSerie: handleSetSerie,
        lv1, setLv1: handleSetLv1,
        lv2, setLv2,
        selectionFilieres, setSelectionFilieres,
        notes, setNotes,
        resultats, setResultats,
        historique, enregistrerDansHistorique, supprimerHistorique,
        reset,
      }}
    >
      {children}
    </SimulationContext.Provider>
  )
}

export const useSimulation = () => useContext(SimulationContext)
