import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Search, Calculator, Building2, Briefcase, Wand2, History, Scale, User,
  LayoutDashboard, CornerDownLeft, GraduationCap, Sparkles,
} from 'lucide-react'
import { FILIERES } from '../data/filieres.js'

const PAGES = [
  { icon: LayoutDashboard, label: 'Tableau de bord', to: '/dashboard' },
  { icon: Sparkles, label: 'Consultation Bourse (200 FCFA)', to: '/consultation/saisie' },
  { icon: Calculator, label: 'Simulateur gratuit', to: '/simulateur/saisie' },
  { icon: Building2, label: 'Annuaire des universités', to: '/universites' },
  { icon: Briefcase, label: 'Recherche par métier', to: '/debouches-pro' },
  { icon: Scale, label: 'Comparateur de filières', to: '/comparateur' },
  { icon: Wand2, label: "Test d'orientation", to: '/quiz' },
  { icon: History, label: 'Historique', to: '/historique' },
  { icon: User, label: 'Mon profil', to: '/profil' },
]

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const navigate = useNavigate()

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const pages = PAGES.filter(p => !q || p.label.toLowerCase().includes(q)).map(p => ({ type: 'page', ...p }))
    const filieres = !q
      ? []
      : FILIERES.filter(f => f.filiere.toLowerCase().includes(q) || f.etablissement.toLowerCase().includes(q))
          .slice(0, 6)
          .map(f => ({ type: 'filiere', icon: GraduationCap, label: f.filiere, sub: `${f.universite} — ${f.etablissement}`, to: '/simulateur/saisie' }))
    return [...pages, ...filieres]
  }, [query])

  useEffect(() => { setActiveIndex(0) }, [query, open])

  useEffect(() => {
    if (!open) return undefined
    function onKey(e) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, results.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)) }
      if (e.key === 'Enter' && results[activeIndex]) {
        navigate(results[activeIndex].to)
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, results, activeIndex, navigate, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg card !bg-white dark:!bg-royal-800 overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-white/5">
              <Search size={18} className="text-slate-400 shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Rechercher une page, une filière..."
                className="flex-1 bg-transparent outline-none text-sm"
              />
              <kbd className="hidden sm:inline text-[10px] font-semibold text-slate-400 border border-slate-200 dark:border-white/10 rounded px-1.5 py-0.5">ESC</kbd>
            </div>

            <div className="max-h-80 overflow-y-auto py-2">
              {results.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-8">Aucun résultat.</p>
              )}
              {results.map((r, i) => (
                <button
                  key={`${r.type}-${r.label}-${i}`}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => { navigate(r.to); onClose() }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition ${
                    i === activeIndex ? 'bg-royal-50 dark:bg-white/5' : ''
                  }`}
                >
                  <r.icon size={16} className={i === activeIndex ? 'text-royal-700 dark:text-benin-gold' : 'text-slate-400'} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium truncate">{r.label}</span>
                    {r.sub && <span className="block text-xs text-slate-400 truncate">{r.sub}</span>}
                  </span>
                  {i === activeIndex && <CornerDownLeft size={13} className="text-slate-400 shrink-0" />}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
