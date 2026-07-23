import React, { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Briefcase, ArrowRight, GraduationCap } from 'lucide-react'
import { FILIERES, SECTEURS } from '../data/filieres.js'

export default function DebouchesPro() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [secteur, setSecteur] = useState(searchParams.get('secteur') || '')

  const resultats = useMemo(() => {
    if (!query && !secteur) return []
    const q = query.toLowerCase()
    return FILIERES.filter(f => {
      const matchSecteur = !secteur || f.secteur === secteur
      const matchQuery = !q || f.debouches.some(d => d.toLowerCase().includes(q)) || f.filiere.toLowerCase().includes(q)
      return matchSecteur && matchQuery
    })
  }, [query, secteur])

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display font-extrabold text-3xl mb-1">Recherche par métier</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">
        Partez d'un métier ou d'un secteur qui vous intéresse pour trouver la filière, la
        faculté et la série du BAC recommandée.
      </p>

      <div className="card p-5 mb-8 space-y-4">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input-field pl-11"
            placeholder="Ex : ingénieur, journaliste, comptable, agronome..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <motion.button whileTap={{ scale: 0.95 }}
            onClick={() => setSecteur('')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${!secteur ? 'bg-royal-700 text-white' : 'bg-slate-100 dark:bg-royal-800 text-slate-600 dark:text-slate-300'}`}
          >
            Tous les secteurs
          </motion.button>
          {SECTEURS.map(s => (
            <motion.button whileTap={{ scale: 0.95 }}
              key={s}
              onClick={() => setSecteur(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${secteur === s ? 'bg-royal-700 text-white' : 'bg-slate-100 dark:bg-royal-800 text-slate-600 dark:text-slate-300'}`}
            >
              {s}
            </motion.button>
          ))}
        </div>
      </div>

      {query === '' && secteur === '' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16 text-slate-400">
          <Briefcase size={40} className="mx-auto mb-3 opacity-40" />
          <p>Tapez un métier ou choisissez un secteur pour démarrer la recherche.</p>
        </motion.div>
      )}

      <div className="space-y-4">
        <AnimatePresence>
          {resultats.map((f, i) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: i * 0.04 }}
              className="card p-5"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="badge bg-royal-100 dark:bg-royal-800 text-royal-700 dark:text-royal-200">{f.universite}</span>
                <span className="badge bg-slate-100 dark:bg-royal-700 text-slate-600 dark:text-slate-300">{f.secteur}</span>
              </div>
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <GraduationCap size={18} className="text-royal-600" /> {f.filiere}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{f.etablissement}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                <span className="font-semibold">Débouchés :</span> {f.debouches.join(' · ')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span className="font-semibold">BAC recommandés :</span> {f.bacRecommande.join(', ')}
              </p>
              <a href="/simulateur/saisie" className="inline-flex items-center gap-1 text-xs font-semibold text-benin-goldDark mt-3">
                Simuler mes chances <ArrowRight size={14} />
              </a>
            </motion.div>
          ))}
        </AnimatePresence>
        {(query || secteur) && resultats.length === 0 && (
          <p className="text-center text-slate-400 py-10">Aucun métier correspondant trouvé dans notre base actuelle.</p>
        )}
      </div>
    </div>
  )
}
