import React, { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Building2, Search } from 'lucide-react'
import { FILIERES, UNIVERSITES } from '../data/filieres.js'
import FiliereCard from '../components/FiliereCard.jsx'

export default function Universites() {
  const [active, setActive] = useState(UNIVERSITES[0].code)
  const [query, setQuery] = useState('')

  const entites = useMemo(() => {
    const filtres = FILIERES.filter(f => f.universite === active && (!query || f.filiere.toLowerCase().includes(query.toLowerCase()) || f.etablissement.toLowerCase().includes(query.toLowerCase())))
    const map = new Map()
    filtres.forEach(f => {
      if (!map.has(f.etablissement)) map.set(f.etablissement, [])
      map.get(f.etablissement).push(f)
    })
    return [...map.entries()]
  }, [active, query])

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="font-display font-extrabold text-3xl mb-1">Universités publiques du Bénin</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">Quotas d'allocations, modes d'entrée et critères d'admission par entité.</p>

      <div className="flex flex-wrap gap-2 mb-6">
        {UNIVERSITES.map(u => (
          <motion.button
            key={u.code}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActive(u.code)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              active === u.code ? 'bg-royal-700 text-white' : 'bg-white dark:bg-royal-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10'
            }`}
          >
            {u.code}
          </motion.button>
        ))}
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{UNIVERSITES.find(u => u.code === active)?.nom}</p>

      <div className="relative mb-8 max-w-md">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input-field pl-11" placeholder="Rechercher une entité ou filière..." value={query} onChange={e => setQuery(e.target.value)} />
      </div>

      <div className="space-y-10">
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-10">
            {entites.map(([etablissement, filieres]) => (
              <div key={etablissement}>
                <h3 className="font-display font-bold text-lg flex items-center gap-2 mb-4">
                  <Building2 size={18} className="text-royal-600" /> {etablissement}
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filieres.map(f => (
                    <FiliereCard key={f.id} filiere={f} selected={false} onSelect={() => {}} showCompare />
                  ))}
                </div>
              </div>
            ))}
            {entites.length === 0 && <p className="text-center text-slate-400 py-10">Aucun résultat pour cette recherche.</p>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
