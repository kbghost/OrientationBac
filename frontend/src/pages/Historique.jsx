import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { History, Trash2, Award, Clock, Gift, Sparkles } from 'lucide-react'
import { useSimulation } from '../context/SimulationContext.jsx'

const STATUT_COLORS = {
  bourse: 'text-emerald-600 dark:text-emerald-400',
  aide: 'text-amber-600 dark:text-amber-400',
  payant: 'text-amber-600 dark:text-amber-400',
  'non-eligible': 'text-red-600 dark:text-red-400',
}

export default function Historique() {
  const { historique, supprimerHistorique } = useSimulation()

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="font-display font-extrabold text-3xl mb-1 flex items-center gap-2">
        <History size={26} className="text-royal-600" /> Historique
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">Vos 20 dernières simulations et consultations, conservées localement sur cet appareil.</p>

      {historique.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <Clock size={40} className="mx-auto mb-3 opacity-40" />
          <p>Aucune activité enregistrée pour l'instant.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {historique.map(entry => {
              const isConsultation = entry.type === 'consultation'
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  className="card p-5"
                >
                  <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="badge bg-royal-100 dark:bg-royal-800 text-royal-700 dark:text-royal-200">
                        Série {entry.serie}
                      </span>
                      {isConsultation ? (
                        <span className="chip border-transparent bg-benin-gold text-royal-900">
                          <Sparkles size={11} /> Consultation Bourse
                        </span>
                      ) : (
                        <span className="chip border-transparent bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                          <Gift size={11} /> Simulation gratuite
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">{new Date(entry.date).toLocaleString('fr-FR')}</span>
                      <button onClick={() => supprimerHistorique(entry.id)} className="text-slate-400 hover:text-benin-red">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {entry.filieres.map((f, i) => (
                      <div key={i} className="flex items-center justify-between gap-2 text-sm">
                        <span className="min-w-0 truncate">{i + 1}. {f.nom} <span className="text-slate-400">({f.universite})</span></span>
                        <span className={`font-semibold flex items-center gap-1 shrink-0 ${STATUT_COLORS[f.statut]}`}>
                          <Award size={13} /> {f.moyenne.toFixed(2)}/20
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
