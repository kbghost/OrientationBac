import React from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'

const CONFIG = {
  green: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', ring: 'ring-emerald-500', text: 'text-emerald-700 dark:text-emerald-400', bar: 'bg-emerald-500', Icon: CheckCircle2 },
  orange: { bg: 'bg-amber-50 dark:bg-amber-900/20', ring: 'ring-amber-500', text: 'text-amber-700 dark:text-amber-400', bar: 'bg-amber-500', Icon: AlertTriangle },
  red: { bg: 'bg-red-50 dark:bg-red-900/20', ring: 'ring-red-500', text: 'text-red-700 dark:text-red-400', bar: 'bg-red-500', Icon: XCircle },
}

export default function GaugeStatus({ moyenne, statut, filiereName, strategie }) {
  const cfg = CONFIG[statut.couleur] || CONFIG.orange
  const pct = Math.min(100, Math.max(4, (moyenne / 20) * 100))
  const { Icon } = cfg

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className={`card p-5 ${cfg.bg} ring-1 ${cfg.ring}/30`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 dark:text-slate-400">{filiereName}</p>
            {strategie && (
              <span className={`chip border-transparent text-[10px] shrink-0 ${
                strategie === 'Sûr' ? 'bg-benin-green text-white' : strategie === 'Équilibré' ? 'bg-benin-gold text-royal-900' : 'bg-benin-red text-white'
              }`}>{strategie}</span>
            )}
          </div>
          <p className={`font-display font-extrabold text-xl sm:text-2xl mt-1 ${cfg.text}`}>{statut.label}</p>
        </div>
        <motion.div initial={{ rotate: -20, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="shrink-0">
          <Icon className={cfg.text} size={28} />
        </motion.div>
      </div>

      <div className="mt-4">
        <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
          <span>Moyenne de classement</span>
          <span>{moyenne.toFixed(2)} / 20</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-royal-700 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className={`h-full rounded-full ${cfg.bar}`}
          />
        </div>
      </div>
    </motion.div>
  )
}
