import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Scale, X, Award, Users, ListChecks, Briefcase, Building2, GraduationCap } from 'lucide-react'
import { useCompare } from '../context/CompareContext.jsx'
import { FILIERES } from '../data/filieres.js'
import { getMatiereLabel } from '../data/bacSeries.js'
import FaculteBadge from '../components/FaculteBadge.jsx'

// Grille responsive : cartes empilées sur mobile (tout est visible sans
// défilement horizontal), colonnes côte à côte à partir de sm. Les classes
// sont écrites en toutes lettres (et non générées dynamiquement) pour que
// Tailwind les détecte correctement au build.
const GRID_COLS = { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3' }

const CRITERES = [
  { key: 'universite', label: 'Université', icon: Building2 },
  { key: 'etablissement', label: 'École / Faculté', icon: Building2 },
  { key: 'modeEntree', label: "Mode d'entrée", icon: GraduationCap },
  { key: 'quotaBourse', label: 'Places de bourse', icon: Award },
  { key: 'quotaAide', label: "Places d'aide", icon: Users },
]

export default function Comparateur() {
  const { compareIds, toggleCompare, clearCompare, maxCompare } = useCompare()
  const filieres = FILIERES.filter(f => compareIds.includes(f.id))

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-1">
        <h1 className="font-display font-extrabold text-3xl flex items-center gap-2">
          <Scale size={26} className="text-royal-600" /> Comparer des filières
        </h1>
        {filieres.length > 0 && (
          <button onClick={clearCompare} className="btn-outline !py-2 !px-3 text-xs">Tout effacer</button>
        )}
      </div>
      <p className="text-slate-500 dark:text-slate-400 mb-8">
        Jusqu'à {maxCompare} filières, toutes les informations affichées sans avoir à faire défiler.
        Ajoutez-en depuis l'annuaire des universités ou le simulateur.
      </p>

      {filieres.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <Scale size={40} className="mx-auto mb-3 opacity-40" />
          <p>Aucune filière à comparer pour le moment. Cliquez sur "Comparer" sur une fiche filière.</p>
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${GRID_COLS[filieres.length] || 'sm:grid-cols-3'} gap-5`}>
          <AnimatePresence>
            {filieres.map(f => (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="card overflow-hidden"
              >
                <div className="bg-gradient-to-br from-royal-800 to-royal-900 text-white p-4 relative">
                  <button onClick={() => toggleCompare(f.id)} className="absolute top-3 right-3 text-white/60 hover:text-white">
                    <X size={16} />
                  </button>
                  <p className="font-display font-bold text-base pr-6">{f.filiere}</p>
                  <div className="mt-2"><FaculteBadge type={f.typeEtablissement} /></div>
                </div>

                <div className="p-4 space-y-3">
                  {CRITERES.map(c => (
                    <div key={c.key} className="flex items-start justify-between gap-3 text-sm border-b border-slate-100 dark:border-white/5 pb-2 last:border-0 last:pb-0">
                      <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0"><c.icon size={12} /> {c.label}</span>
                      <span className="font-medium text-right">{f[c.key]}</span>
                    </div>
                  ))}

                  <div>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mb-1"><ListChecks size={12} /> Matières demandées</p>
                    <p className="text-sm">{f.matieres.map(getMatiereLabel).join(', ')}</p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mb-1"><Briefcase size={12} /> Débouchés</p>
                    <p className="text-sm">{f.debouches.join(', ')}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
