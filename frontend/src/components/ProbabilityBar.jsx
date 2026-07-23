import React from 'react'
import { motion } from 'framer-motion'
import { Award, HandCoins, CreditCard, TrendingUp } from 'lucide-react'

const SEGMENTS = [
  {
    key: 'probBourse',
    label: 'Bourse d\'État',
    shortLabel: 'Bourse',
    icon: Award,
    color: '#0a6b3d',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    text: 'text-emerald-800 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800',
    barColor: 'from-emerald-500 to-emerald-700',
    description: 'Prise en charge complète par l\'État (logement, scolarité, bourse mensuelle)',
  },
  {
    key: 'probAide',
    label: 'Aide / Secours FPP',
    shortLabel: 'Aide / FPP',
    icon: HandCoins,
    color: '#d97706',
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    text: 'text-amber-800 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800',
    barColor: 'from-amber-400 to-amber-600',
    description: 'Aide partielle ou Fonds de Participation des Parents (secours universitaire)',
  },
  {
    key: 'probPayant',
    label: 'Entièrement Payant',
    shortLabel: 'Payant',
    icon: CreditCard,
    color: '#dc2626',
    bg: 'bg-red-50 dark:bg-red-900/20',
    text: 'text-red-700 dark:text-red-400',
    border: 'border-red-200 dark:border-red-800',
    barColor: 'from-red-400 to-red-600',
    description: 'Accès possible mais sans allocation de l\'État — frais à charge entière',
  },
]

function getStrengthLabel(pct) {
  if (pct >= 75) return { label: 'Très élevée', color: 'text-emerald-600 dark:text-emerald-400' }
  if (pct >= 55) return { label: 'Élevée', color: 'text-emerald-600 dark:text-emerald-400' }
  if (pct >= 40) return { label: 'Moyenne', color: 'text-amber-600 dark:text-amber-400' }
  if (pct >= 20) return { label: 'Faible', color: 'text-orange-600 dark:text-orange-400' }
  return { label: 'Très faible', color: 'text-red-600 dark:text-red-400' }
}

export default function ProbabilityBar({ proba }) {
  const bestStatut = proba.statut // 'bourse' | 'aide' | 'payant' | 'non-eligible'

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <TrendingUp size={14} className="text-royal-600 dark:text-royal-300" />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Probabilités estimées</span>
          <span className="text-[10px] text-slate-400 ml-1">(heuristique, non garanti)</span>
        </div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
          bestStatut === 'bourse' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
          bestStatut === 'aide' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
          'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
        }`}>
          {bestStatut === 'bourse' ? '🏆 Bourse probable' : bestStatut === 'aide' ? '📋 Aide probable' : '💳 Payant probable'}
        </span>
      </div>

      {/* Barre composite tricolore */}
      <div>
        <div className="flex h-4 w-full rounded-full overflow-hidden bg-slate-200 dark:bg-royal-700 shadow-inner">
          {SEGMENTS.map((s) => {
            const val = proba[s.key] || 0
            const width = Math.max(val > 0 ? val : 0, val > 0 ? 2 : 0)
            return (
              <motion.div
                key={s.key}
                initial={{ width: 0 }}
                animate={{ width: `${width}%` }}
                transition={{ duration: 1.1, ease: 'easeOut', delay: SEGMENTS.indexOf(s) * 0.15 }}
                className={`bg-gradient-to-r ${s.barColor} relative`}
                title={`${s.label} : ${val}%`}
              />
            )
          })}
        </div>
        {/* Légende mini sous la barre */}
        <div className="flex justify-between mt-1 text-[10px] text-slate-400">
          <span className="text-emerald-600 dark:text-emerald-500 font-semibold">Bourse</span>
          <span className="text-amber-600 dark:text-amber-500 font-semibold">Aide</span>
          <span className="text-red-500 dark:text-red-400 font-semibold">Payant</span>
        </div>
      </div>

      {/* Cartes détaillées pour chaque statut */}
      <div className="grid grid-cols-3 gap-2">
        {SEGMENTS.map((s) => {
          const val = proba[s.key] || 0
          const strength = getStrengthLabel(val)
          const Icon = s.icon
          const isActive = (
            (s.key === 'probBourse' && bestStatut === 'bourse') ||
            (s.key === 'probAide' && bestStatut === 'aide') ||
            (s.key === 'probPayant' && (bestStatut === 'payant' || bestStatut === 'non-eligible'))
          )
          return (
            <div
              key={s.key}
              className={`rounded-xl border p-2.5 transition-all ${
                isActive
                  ? `${s.bg} ${s.border} shadow-sm ring-1 ${s.border}`
                  : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 opacity-70'
              }`}
            >
              <div className="flex items-center gap-1 mb-1">
                <Icon size={12} style={{ color: s.color }} />
                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300 truncate">{s.shortLabel}</span>
              </div>
              <p className="font-display font-extrabold text-lg leading-none" style={{ color: s.color }}>
                {val}%
              </p>
              <p className={`text-[10px] font-semibold mt-0.5 ${strength.color}`}>
                {strength.label}
              </p>
            </div>
          )
        })}
      </div>

      {/* Description du statut le plus probable */}
      {(() => {
        const active = SEGMENTS.find(s =>
          (s.key === 'probBourse' && bestStatut === 'bourse') ||
          (s.key === 'probAide' && bestStatut === 'aide') ||
          (s.key === 'probPayant' && (bestStatut === 'payant' || bestStatut === 'non-eligible'))
        )
        return active ? (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/5 rounded-lg px-3 py-2 border border-slate-100 dark:border-white/10">
            <span className="font-semibold" style={{ color: active.color }}>Scénario le plus probable :</span>{' '}
            {active.description}
          </p>
        ) : null
      })()}
    </div>
  )
}
