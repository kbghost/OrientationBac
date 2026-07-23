import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Heart, Sparkles, Info } from 'lucide-react'
import SeriesSelect from '../../components/SeriesSelect.jsx'
import StepProgress, { STEPS_CONSULTATION } from '../../components/StepProgress.jsx'
import { getMatiereLabel, getMatieresSerie, isSeriesLettres } from '../../data/bacSeries.js'
import { SECTEURS } from '../../data/filieres.js'
import LanguesSelect from '../../components/LanguesSelect.jsx'
import { useMatching } from '../../context/MatchingContext.jsx'
import { filieresEligibles } from '../../utils/algorithmeOrientation.js'

export default function ConsultationSaisie() {
  const { serie, setSerie, lv1, setLv1, lv2, setLv2, notes, setNotes, passion, setPassion, reveDetail, setReveDetail } = useMatching()
  const navigate = useNavigate()

  const isLettres = isSeriesLettres(serie)
  const matieresSerie = useMemo(() => (serie ? getMatieresSerie(serie, lv1, lv2) : []), [serie, lv1, lv2])
  const eligibles = useMemo(() => (serie ? filieresEligibles(serie, lv1, lv2) : []), [serie, lv1, lv2])

  const notesInvalides = matieresSerie.filter(m => {
    const v = notes[m]
    return v !== undefined && v !== '' && (Number(v) < 0 || Number(v) > 20)
  })
  const notesCompletes = matieresSerie.length > 0 && matieresSerie.every(m => notes[m] !== undefined && notes[m] !== '')
  const canProceed = serie && (!isLettres || (lv1 && lv2)) && notesCompletes && notesInvalides.length === 0 && eligibles.length > 0

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <StepProgress current="saisie" steps={STEPS_CONSULTATION} canGoBack={false} />

      <div className="text-center mb-8">
        <span className="chip border-transparent bg-benin-gold text-royal-900 mx-auto">
          <Sparkles size={12} /> Consultation Bourse — 300 FCFA
        </span>
        <h1 className="font-display font-extrabold text-3xl mt-3">Trouvez vos 6 meilleures chances de bourse</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-xl mx-auto">
          Entrez toutes vos notes du BAC. Notre algorithme analysera{' '}
          <strong>toutes les filières compatibles</strong> avec votre série pour vous proposer les 6 qui
          maximisent vos chances de bourse ou d'aide de l'État.
        </p>
        <div className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-full px-3 py-1.5">
          <Info size={11} /> Méthode heuristique — Résultats indicatifs, non garantis
        </div>
      </div>

      <div className="card p-6 space-y-6">
        <div>
          <label className="label-field">Votre série du BAC</label>
          <SeriesSelect value={serie} onChange={setSerie} />
        </div>

        <LanguesSelect serie={serie} lv1={lv1} onChangeLv1={setLv1} lv2={lv2} onChangeLv2={setLv2} />

        <AnimatePresence>
          {serie && eligibles.length === 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/10 rounded-xl p-3 overflow-hidden"
            >
              <Info size={16} className="shrink-0" /> Notre base ne couvre pas encore suffisamment de filières validées pour la série {serie}. Essayez le Simulateur classique (gratuit) en attendant, ou revenez bientôt.
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {serie && eligibles.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div>
                <p className="label-field mb-2">Toutes vos notes ({matieresSerie.length} matières de la série {serie})</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {matieresSerie.map(m => {
                    const val = notes[m]
                    const invalid = val !== undefined && val !== '' && (Number(val) < 0 || Number(val) > 20)
                    return (
                      <div key={m}>
                        <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">{getMatiereLabel(m)}</label>
                        <input
                          type="number" min="0" max="20" step="0.25"
                          className={`input-field ${invalid ? 'is-invalid' : ''}`}
                          placeholder="Note / 20"
                          value={val ?? ''}
                          onChange={e => setNotes(n => ({ ...n, [m]: e.target.value }))}
                        />
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-white/5 pt-5">
                <label className="label-field flex items-center gap-1.5"><Heart size={13} className="text-benin-red" /> Votre passion / secteur qui vous attire (optionnel)</label>
                <select className="input-field" value={passion} onChange={e => setPassion(e.target.value)}>
                  <option value="">Je n'ai pas de préférence particulière</option>
                  {SECTEURS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Si vos notes le permettent, nous privilégierons une filière de ce secteur. Sinon,
                  nous vous montrerons honnêtement où se trouvent vos meilleures chances de bourse.
                </p>
              </div>

              <div>
                <label className="label-field">Le métier dont vous rêvez (optionnel, juste pour nous — non utilisé dans le calcul)</label>
                <input
                  className="input-field"
                  placeholder="Ex : Devenir ingénieure aéronautique..."
                  value={reveDetail}
                  onChange={e => setReveDetail(e.target.value)}
                  maxLength={120}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileTap={{ scale: 0.97 }}
          disabled={!canProceed}
          onClick={() => navigate('/consultation/paywall')}
          className="btn-gold w-full"
        >
          Lancer la recherche (300 FCFA) <ArrowRight size={18} />
        </motion.button>
      </div>
    </div>
  )
}
