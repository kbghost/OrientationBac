import React from 'react'
import { motion } from 'framer-motion'
import { Award, Users, Building2, ListChecks, Scale, CheckCircle2 } from 'lucide-react'
import { getMatiereLabel } from '../data/bacSeries.js'
import { useCompare } from '../context/CompareContext.jsx'
import FaculteBadge from './FaculteBadge.jsx'

export default function FiliereCard({ filiere, selected, onSelect, showCompare = false }) {
  const { compareIds, toggleCompare, maxCompare } = useCompare()
  const compared = compareIds.includes(filiere.id)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -3 }}
      className={`relative card p-5 transition ${selected ? 'ring-2 ring-benin-gold border-benin-gold shadow-glow bg-amber-50/40 dark:bg-amber-900/10' : ''}`}
    >
      {selected && (
        <motion.span
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          className="absolute -top-2.5 -right-2.5 z-10 w-7 h-7 rounded-full bg-benin-gold text-royal-900 flex items-center justify-center shadow-md"
        >
          <CheckCircle2 size={16} />
        </motion.span>
      )}

      <button onClick={() => onSelect(filiere)} className="text-left w-full">
        <div className="flex items-center gap-2">
          <span className="badge bg-royal-100 dark:bg-royal-800 text-royal-700 dark:text-royal-200">
            <Building2 size={12} /> {filiere.universite}
          </span>
          <span className="badge bg-slate-100 dark:bg-royal-700 text-slate-600 dark:text-slate-300">
            {filiere.modeEntree}
          </span>
        </div>
        <h3 className="font-display font-bold text-lg mt-3">{filiere.filiere}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{filiere.etablissement}</p>

        <div className="mt-2"><FaculteBadge type={filiere.typeEtablissement} /></div>

        <div className="flex gap-4 mt-3 text-xs text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1"><Award size={13} className="text-benin-gold" /> {filiere.quotaBourse} bourses</span>
          <span className="flex items-center gap-1"><Users size={13} className="text-royal-500" /> {filiere.quotaAide} aides</span>
        </div>

        <div className="flex items-center gap-1 mt-3 text-xs text-slate-500 dark:text-slate-400">
          <ListChecks size={13} />
          {filiere.matieres.map(getMatiereLabel).join(' · ')}
        </div>
      </button>

      {selected && (
        <p className="mt-3 text-xs font-semibold text-benin-goldDark dark:text-benin-gold flex items-center gap-1">
          <CheckCircle2 size={13} /> Ajouté à vos choix
        </p>
      )}

      {showCompare && (
        <button
          onClick={() => toggleCompare(filiere.id)}
          disabled={!compared && compareIds.length >= maxCompare}
          className={`mt-3 chip w-full justify-center ${compared ? 'bg-benin-green text-white border-transparent' : 'border-slate-300 dark:border-white/15 text-slate-500 disabled:opacity-40'}`}
        >
          <Scale size={12} /> {compared ? 'Retirer de la comparaison' : 'Comparer'}
        </button>
      )}
    </motion.div>
  )
}
