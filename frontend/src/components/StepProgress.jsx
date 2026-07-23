import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

export const STEPS_SIMULATEUR = [
  { key: 'saisie', label: 'Choix & notes', to: '/simulateur/saisie' },
  { key: 'resultats', label: 'Résultats', to: '/simulateur/resultats' },
]

export const STEPS_CONSULTATION = [
  { key: 'saisie', label: 'Profil & passion', to: '/consultation/saisie' },
  { key: 'paywall', label: 'Paiement', to: '/consultation/paywall' },
  { key: 'resultats', label: 'Recommandations', to: '/consultation/resultats' },
]

export default function StepProgress({ current, steps = STEPS_SIMULATEUR, canGoBack = true }) {
  const navigate = useNavigate()
  const currentIndex = steps.findIndex(s => s.key === current)

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 mb-10">
      {steps.map((s, i) => {
        const done = i < currentIndex
        const active = i === currentIndex
        const clickable = canGoBack && done
        return (
          <React.Fragment key={s.key}>
            <button
              disabled={!clickable}
              onClick={() => clickable && navigate(s.to)}
              className={`flex items-center gap-2 group ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <motion.span
                animate={{
                  backgroundColor: done ? '#0a6b3d' : active ? '#fcd116' : 'transparent',
                  scale: active ? 1.1 : 1,
                }}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                  done ? 'border-benin-green text-white' : active ? 'border-benin-gold text-royal-900' : 'border-slate-300 dark:border-white/15 text-slate-400'
                }`}
              >
                {done ? <Check size={14} /> : i + 1}
              </motion.span>
              <span className={`hidden sm:inline text-xs font-semibold ${active ? 'text-slate-900 dark:text-white' : done ? 'text-slate-500 dark:text-slate-400' : 'text-slate-400 dark:text-slate-600'}`}>
                {s.label}
              </span>
            </button>
            {i < steps.length - 1 && (
              <span className={`w-8 sm:w-16 h-0.5 rounded-full ${i < currentIndex ? 'bg-benin-green' : 'bg-slate-200 dark:bg-white/10'}`} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}
