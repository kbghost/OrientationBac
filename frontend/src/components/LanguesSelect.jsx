import React from 'react'
import { motion } from 'framer-motion'
import { Languages, HelpCircle, CheckCircle2 } from 'lucide-react'
import { LANGUES_VIVANTES, isSeriesLettres } from '../data/bacSeries.js'

export default function LanguesSelect({ serie, lv1, onChangeLv1, lv2, onChangeLv2 }) {
  if (!isSeriesLettres(serie)) return null

  // Options pour LV2 : exclure la langue déjà sélectionnée en LV1
  const optionsLv2 = LANGUES_VIVANTES.filter(l => l !== lv1)

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4 bg-gradient-to-r from-purple-50 to-royal-50 dark:from-purple-900/20 dark:to-royal-900/20 border-purple-200 dark:border-purple-800 space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-sm">
            <Languages size={18} />
          </div>
          <div>
            <h4 className="font-display font-bold text-sm text-purple-900 dark:text-purple-200">
              Langues Vivantes (Série {serie}) — Sélection Obligatoire
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Choisissez librement la répartition de vos langues vivantes.
            </p>
          </div>
        </div>
        {lv1 && lv2 && (
          <span className="chip border-transparent bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs">
            <CheckCircle2 size={12} /> Configuration valide
          </span>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-3 pt-1">
        {/* Champ 1 : LV1 (Coeff 3) */}
        <div>
          <label className="label-field text-xs font-semibold text-purple-950 dark:text-purple-300 mb-1 flex items-center justify-between">
            <span>Langue Vivante 1 (LV1) *</span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-200 dark:bg-purple-800 text-purple-800 dark:text-purple-200">
              Coeff 3
            </span>
          </label>
          <select
            className="input-field border-purple-300 focus:border-purple-600 focus:ring-purple-600"
            value={lv1 || ''}
            onChange={e => onChangeLv1(e.target.value)}
          >
            <option value="">-- Choisissez votre LV1 --</option>
            {LANGUES_VIVANTES.map(lang => (
              <option key={lang} value={lang}>
                {lang} (LV1)
              </option>
            ))}
          </select>
        </div>

        {/* Champ 2 : LV2 (Coeff 2) — Exclut la langue sélectionnée en LV1 */}
        <div>
          <label className="label-field text-xs font-semibold text-purple-950 dark:text-purple-300 mb-1 flex items-center justify-between">
            <span>Langue Vivante 2 (LV2) *</span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-royal-200 dark:bg-royal-800 text-royal-800 dark:text-royal-200">
              Coeff 2
            </span>
          </label>
          <select
            className="input-field border-purple-300 focus:border-purple-600 focus:ring-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!lv1}
            value={lv2 || ''}
            onChange={e => onChangeLv2(e.target.value)}
          >
            <option value="">
              {lv1 ? '-- Choisissez votre LV2 --' : '-- Sélectionnez d\'abord la LV1 --'}
            </option>
            {optionsLv2.map(lang => (
              <option key={lang} value={lang}>
                {lang} (LV2)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5 pt-1">
        <HelpCircle size={13} className="shrink-0 mt-0.5 text-purple-600 dark:text-purple-400" />
        <span>
          <strong>Règle officielle Bénin :</strong> Note {lv1 || 'LV1'} × 3 + Note {lv2 || 'LV2'} × 2 (total 5 coeffs).
          {lv1 && lv2 && ` Vos choix actuels : ${lv1} (LV1, Coeff 3) et ${lv2} (LV2, Coeff 2).`}
        </span>
      </div>
    </motion.div>
  )
}
