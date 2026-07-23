import React from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import MobileMoneyPaywall from '../../components/MobileMoneyPaywall.jsx'
import StepProgress, { STEPS_CONSULTATION } from '../../components/StepProgress.jsx'
import { useMatching } from '../../context/MatchingContext.jsx'
import { Target, Heart, FileDown, ListChecks } from 'lucide-react'
import { getMatiereLabel } from '../../data/bacSeries.js'

export default function ConsultationPaywall() {
  const { serie, notes, passion, setIsPaid } = useMatching()
  const navigate = useNavigate()

  if (!serie || Object.keys(notes).length === 0) return <Navigate to="/consultation/saisie" replace />

  const handleSuccess = () => {
    setIsPaid(true)
    navigate('/consultation/resultats')
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-14">
      <StepProgress current="paywall" steps={STEPS_CONSULTATION} />
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <h1 className="font-display font-extrabold text-3xl mb-3">Prêt à découvrir vos 3 meilleures options ?</h1>
          <p className="text-slate-500 dark:text-slate-400 mb-6">
            Notre algorithme va analyser vos notes sur l'ensemble des filières disponibles pour
            votre série et vous recommander les 3 qui maximisent réellement vos chances de bourse
            ou d'aide universitaire.
          </p>

          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="surface-muted p-4 mb-6">
            <p className="label-field mb-2 flex items-center gap-1"><ListChecks size={13} /> Récapitulatif de votre saisie</p>
            <p className="text-sm">Série : <span className="font-semibold">{serie}</span></p>
            <p className="text-sm mt-1">
              Notes renseignées : {Object.entries(notes).map(([k, v]) => `${getMatiereLabel(k)} (${v}/20)`).join(', ')}
            </p>
            {passion && (
              <p className="text-sm mt-1 flex items-center gap-1"><Heart size={13} className="text-benin-red" /> Passion déclarée : <span className="font-semibold">{passion}</span></p>
            )}
          </motion.div>

          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2"><Target size={18} className="text-benin-green" /> Analyse de toutes les filières compatibles</li>
            <li className="flex items-center gap-2"><Heart size={18} className="text-benin-red" /> Priorité à votre passion, sans sacrifier vos chances</li>
            <li className="flex items-center gap-2"><FileDown size={18} className="text-royal-600" /> Rapport PDF personnalisé</li>
          </ul>
        </div>
        <MobileMoneyPaywall amount={300} onSuccess={handleSuccess} />
      </div>
    </div>
  )
}
