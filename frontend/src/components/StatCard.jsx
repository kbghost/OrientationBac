import React from 'react'
import { motion } from 'framer-motion'
import CountUp from './CountUp.jsx'

export default function StatCard({ icon: Icon, label, value, accent = 'royal' }) {
  const accents = {
    royal: 'text-royal-700 dark:text-royal-300 bg-royal-50 dark:bg-royal-800/60',
    green: 'text-benin-green dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20',
    gold: 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20',
  }
  const numeric = typeof value === 'number'
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -2 }}
      className="card p-5 flex items-center gap-4"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${accents[accent]}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-2xl font-display font-extrabold leading-none">
          {numeric ? <CountUp value={value} /> : value}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</p>
      </div>
    </motion.div>
  )
}
