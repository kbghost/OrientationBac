import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ArrowRight, CheckCircle2, AlertCircle, ListFilter, Sparkles, X, Gift, ClipboardList } from 'lucide-react'
import SeriesSelect from '../../components/SeriesSelect.jsx'
import FiliereCard from '../../components/FiliereCard.jsx'
import StepProgress, { STEPS_SIMULATEUR } from '../../components/StepProgress.jsx'
import { FILIERES, UNIVERSITES, getMatieresPourSerie } from '../../data/filieres.js'
import { getMatiereLabel, isSeriesLettres } from '../../data/bacSeries.js'
import LanguesSelect from '../../components/LanguesSelect.jsx'
import { useSimulation } from '../../context/SimulationContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { validerStrategieChoix, calculerMoyenneClassement, estimerProbabilites } from '../../utils/algorithmeOrientation.js'

export default function Saisie() {
  const { serie, setSerie, lv1, setLv1, lv2, setLv2, selectionFilieres, setSelectionFilieres, notes, setNotes } = useSimulation()
  const [query, setQuery] = useState('')
  const [universiteFilter, setUniversiteFilter] = useState('')
  const navigate = useNavigate()
  const { notify } = useToast()

  const filieresFiltrees = useMemo(() => {
    return FILIERES.filter(f => {
      const matchClassement = f.modeEntree === 'Classement'
      const matchSerie = !serie || f.bacRecommande.includes(serie)
      const matchQuery = !query || f.filiere.toLowerCase().includes(query.toLowerCase()) || f.etablissement.toLowerCase().includes(query.toLowerCase())
      const matchUniv = !universiteFilter || f.universite === universiteFilter
      return matchClassement && matchSerie && matchQuery && matchUniv
    })
  }, [serie, query, universiteFilter])

  // Sélection d'une filière — donne TOUJOURS un retour immédiat et visible
  // (notification + barre fixée en haut de page), même si la liste est longue.
  const toggleFiliere = (filiere) => {
    setSelectionFilieres(prev => {
      const already = prev.findIndex(f => f?.id === filiere.id)
      if (already >= 0) {
        const copy = [...prev]; copy[already] = null
        notify(`« ${filiere.filiere} » retiré de vos choix.`, 'info')
        return copy
      }
      const emptyIndex = prev.findIndex(f => f === null)
      if (emptyIndex === -1) {
        notify('Vous avez déjà 3 choix. Retirez-en un pour en ajouter un autre.', 'error')
        return prev
      }
      const copy = [...prev]; copy[emptyIndex] = filiere
      notify(`« ${filiere.filiere} » ajouté en choix n°${emptyIndex + 1}.`, 'success')
      return copy
    })
  }

  const retirerChoix = (index) => {
    setSelectionFilieres(prev => {
      const copy = [...prev]
      if (copy[index]) notify(`« ${copy[index].filiere} » retiré de vos choix.`, 'info')
      copy[index] = null
      return copy
    })
  }

  const matieresRequises = useMemo(() => {
    const set = new Map()
    selectionFilieres.filter(Boolean).forEach(f => getMatieresPourSerie(f, serie, lv1, lv2).forEach(m => set.set(m, true)))
    return [...set.keys()]
  }, [selectionFilieres, serie, lv1, lv2])

  const choixCount = selectionFilieres.filter(Boolean).length
  const notesInvalides = matieresRequises.filter(m => {
    const v = notes[m]
    return v !== undefined && v !== '' && (Number(v) < 0 || Number(v) > 20)
  })
  const notesCompletes = matieresRequises.length > 0 && matieresRequises.every(m => notes[m] !== undefined && notes[m] !== '')
  const isLettres = isSeriesLettres(serie)
  const canProceed = serie && (!isLettres || (lv1 && lv2)) && choixCount > 0 && notesCompletes && notesInvalides.length === 0
  const strategie = validerStrategieChoix(selectionFilieres.filter(Boolean))

  const premierChoix = selectionFilieres[0]
  const apercu = useMemo(() => {
    if (!premierChoix || !serie || (isLettres && (!lv1 || !lv2)) || notesInvalides.length > 0) return null
    const matieresVoeu1 = getMatieresPourSerie(premierChoix, serie, lv1, lv2)
    const complet = matieresVoeu1.every(m => notes[m] !== undefined && notes[m] !== '')
    if (!complet) return null
    try {
      const { moyenne } = calculerMoyenneClassement(serie, matieresVoeu1, notes, lv1, lv2)
      const proba = estimerProbabilites(moyenne, premierChoix)
      return { moyenne, proba }
    } catch { return null }
  }, [premierChoix, serie, lv1, lv2, notes, notesInvalides.length, isLettres])

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 pb-24 md:pb-10">
      <StepProgress current="saisie" steps={STEPS_SIMULATEUR} canGoBack={false} />
      <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
        <h1 className="font-display font-extrabold text-3xl">Choisir mes filières</h1>
        <span className="chip border-transparent bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
          <Gift size={12} /> 100% gratuit
        </span>
      </div>
      <p className="text-slate-500 dark:text-slate-400 mb-5 text-center sm:text-left">Sélectionnez votre série, puis choisissez jusqu'à 3 filières (le choix 1 est votre priorité).</p>

      {/* Barre de choix TOUJOURS visible en haut, même dans une longue liste */}
      <div className="sticky top-[68px] z-30 mb-6">
        <div className="card !bg-white/95 dark:!bg-royal-800/95 backdrop-blur p-3 shadow-lg">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">
              <ClipboardList size={14} /> Vos choix ({choixCount}/3) :
            </span>
            {selectionFilieres.map((f, i) => (
              <motion.div
                layout
                key={i}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`flex items-center gap-1.5 rounded-full pl-2.5 pr-1.5 py-1 text-xs font-semibold ${
                  f ? 'bg-benin-gold text-royal-900' : 'bg-slate-100 dark:bg-white/5 text-slate-400 border border-dashed border-slate-300 dark:border-white/15'
                }`}
              >
                <span className="max-w-[110px] sm:max-w-[160px] truncate">{f ? f.filiere : `Choix ${i + 1}`}</span>
                {f && (
                  <button onClick={() => retirerChoix(i)} aria-label="Retirer ce choix" className="w-4 h-4 rounded-full bg-royal-900/10 hover:bg-royal-900/25 flex items-center justify-center shrink-0">
                    <X size={11} />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-4 flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label className="label-field">Série du BAC</label>
              <SeriesSelect value={serie} onChange={setSerie} />
            </div>
            <div className="flex-1">
              <label className="label-field flex items-center gap-1">
                <ListFilter size={12} /> Université
              </label>
              <select className="input-field" value={universiteFilter} onChange={e => setUniversiteFilter(e.target.value)}>
                <option value="">Toutes les universités</option>
                {UNIVERSITES.map(u => <option key={u.code} value={u.code}>{u.code} — {u.nom}</option>)}
              </select>
            </div>
          </div>

          <LanguesSelect
            serie={serie}
            lv1={lv1}
            onChangeLv1={setLv1}
            lv2={lv2}
            onChangeLv2={setLv2}
          />

          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input-field pl-11"
              placeholder="Rechercher une filière ou un établissement..."
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>

          <AnimatePresence>
            {!serie && (
              <motion.div
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="card p-4 flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/10 overflow-hidden"
              >
                <AlertCircle size={16} /> Sélectionnez d'abord votre série pour filtrer les filières compatibles.
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid sm:grid-cols-2 gap-4">
            <AnimatePresence>
              {filieresFiltrees.map(f => (
                <FiliereCard
                  key={f.id}
                  filiere={f}
                  selected={selectionFilieres.some(s => s?.id === f.id)}
                  onSelect={toggleFiliere}
                />
              ))}
            </AnimatePresence>
            {filieresFiltrees.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400 col-span-2 text-center py-10">Aucune filière trouvée pour ces critères.</p>
            )}
          </div>
        </div>

        <div className="space-y-5 lg:sticky lg:top-[136px] self-start">
          <AnimatePresence>
            {!strategie.ok && choixCount > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="text-xs text-benin-redDark bg-red-50 dark:bg-red-900/10 rounded-xl p-3 overflow-hidden"
              >
                {strategie.message}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {matieresRequises.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
                <h3 className="font-display font-bold mb-3">Vos notes du BAC</h3>
                <div className="space-y-3">
                  {matieresRequises.map(m => {
                    const val = notes[m]
                    const invalid = val !== undefined && val !== '' && (Number(val) < 0 || Number(val) > 20)
                    return (
                      <div key={m}>
                        <label className="label-field">{getMatiereLabel(m)}</label>
                        <input
                          type="number" min="0" max="20" step="0.25"
                          className={`input-field ${invalid ? 'is-invalid' : ''}`}
                          placeholder="Note / 20"
                          value={val ?? ''}
                          onChange={e => setNotes(n => ({ ...n, [m]: e.target.value }))}
                        />
                        {invalid && <p className="text-[11px] text-benin-red mt-1">La note doit être comprise entre 0 et 20.</p>}
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {apercu && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
                <h3 className="font-display font-bold mb-2 flex items-center gap-1.5"><Sparkles size={16} className="text-benin-gold" /> Aperçu en direct — Choix 1</h3>
                <p className="font-display font-extrabold text-3xl">{apercu.moyenne.toFixed(2)}/20</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{apercu.proba.label}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.97 }}
            disabled={!canProceed}
            onClick={() => navigate('/simulateur/resultats')}
            className="btn-primary w-full"
          >
            Voir mes résultats <ArrowRight size={18} />
          </motion.button>
        </div>
      </div>
    </div>
  )
}
