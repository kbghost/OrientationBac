import React, { useEffect, useMemo, useRef } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileDown, RotateCcw, Info, Target, Sparkles, Gift, ArrowRight, Compass, AlertTriangle } from 'lucide-react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import confetti from 'canvas-confetti'
import { useSimulation } from '../../context/SimulationContext.jsx'
import { calculerMoyenneClassement, estimerProbabilites, simulerAffectation, validerStrategieChoix } from '../../utils/algorithmeOrientation.js'
import { getMatieresPourSerie } from '../../data/filieres.js'
import GaugeStatus from '../../components/GaugeStatus.jsx'
import ProbabilityBar from '../../components/ProbabilityBar.jsx'
import FaculteBadge from '../../components/FaculteBadge.jsx'
import StepProgress, { STEPS_SIMULATEUR } from '../../components/StepProgress.jsx'
import { getMatiereLabel } from '../../data/bacSeries.js'

export default function Resultats() {
  const { serie, lv1, lv2, selectionFilieres, notes, setResultats, enregistrerDansHistorique, reset } = useSimulation()
  const hasFiredConfetti = useRef(false)

  const filieresChoisies = selectionFilieres.filter(Boolean)

  const computed = useMemo(() => {
    if (!serie || filieresChoisies.length === 0) return []
    return filieresChoisies.map(f => {
      const { moyenne, details } = calculerMoyenneClassement(serie, getMatieresPourSerie(f, serie, lv1, lv2), notes, lv1, lv2)
      const proba = estimerProbabilites(moyenne, f)
      return { filiere: f, moyenne, details, proba }
    })
  }, [serie, lv1, lv2, filieresChoisies, notes])

  const { affectationProbable, strategieParFiliereId } = useMemo(
    () => simulerAffectation(computed.map(c => ({ filiere: c.filiere, moyenne: c.moyenne, proba: c.proba }))),
    [computed]
  )
  const strategieRegle = validerStrategieChoix(filieresChoisies)

  useEffect(() => {
    if (computed.length > 0) {
      setResultats(computed)
      enregistrerDansHistorique({
        type: 'simulation',
        serie,
        filieres: computed.map(c => ({ nom: c.filiere.filiere, universite: c.filiere.universite, moyenne: c.moyenne, statut: c.proba.statut })),
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [computed.length])

  useEffect(() => {
    if (!hasFiredConfetti.current && computed.some(c => c.proba.statut === 'bourse')) {
      hasFiredConfetti.current = true
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.3 }, colors: ['#0a6b3d', '#fcd116', '#e8112d'] })
    }
  }, [computed])

  if (!serie || filieresChoisies.length === 0) return <Navigate to="/simulateur/saisie" replace />

  const downloadPdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('OrientationBac — Rapport de Simulation', 14, 18)
    doc.setFontSize(10)
    doc.text(`Série du BAC : ${serie}`, 14, 26)
    if (affectationProbable) {
      doc.text(`Résultat le plus probable : ${affectationProbable.filiere.filiere}`, 14, 32)
    }

    let y = 40
    computed.forEach((r, idx) => {
      doc.setFontSize(12)
      doc.text(`${idx + 1}. ${r.filiere.filiere} (${r.filiere.universite})`, 14, y)
      doc.setFontSize(10)
      doc.text(`Moyenne : ${r.moyenne.toFixed(2)}/20 — ${r.proba.label}`, 14, y + 6)
      doc.text(`Probabilités — Bourse: ${r.proba.probBourse}% | Aide/FPP: ${r.proba.probAide}% | Payant: ${r.proba.probPayant}%`, 14, y + 12)

      autoTable(doc, {
        startY: y + 16,
        head: [['Matière', 'Note', 'Coefficient', 'Note pondérée']],
        body: r.details.map(d => [d.matiere, d.note, d.coeff, d.pondere]),
        theme: 'grid',
        styles: { fontSize: 9 },
        margin: { left: 14 },
      })
      y = doc.lastAutoTable.finalY + 14
    })

    doc.setFontSize(8)
    doc.text('Estimation indicative — le classement définitif dépend de la commission nationale de sélection.', 14, 285)
    doc.save('rapport-orientation-benin.pdf')
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <StepProgress current="resultats" steps={STEPS_SIMULATEUR} />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-extrabold text-3xl">Vos résultats</h1>
            <span className="chip border-transparent bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
              <Gift size={12} /> Gratuit
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400">Série {serie} — {filieresChoisies.length} choix(x) simulé(s)</p>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadPdf} className="btn-primary !px-4"><FileDown size={18} /> PDF</button>
          <Link to="/simulateur/saisie" onClick={reset} className="btn-outline !px-4"><RotateCcw size={18} /> Nouvelle simulation</Link>
        </div>
      </div>

      {/* Notice méthode heuristique */}
      <div className="card p-4 mb-6 bg-royal-50 dark:bg-royal-800/40 border-royal-200 dark:border-royal-700">
        <div className="flex items-start gap-2">
          <AlertTriangle size={15} className="text-royal-600 dark:text-royal-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-royal-800 dark:text-royal-200 mb-0.5">⚠️ Méthode heuristique — Résultats indicatifs, non garantis</p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Probabilités calculées par un modèle heuristique croisant votre <strong>moyenne pondérée officielle</strong>{' '}
              (formule Guide MESRS : matières fondamentales × coefficients de votre série) avec un{' '}
              <strong>indice de sélectivité estimé</strong> pour chaque filière.
              Nous n'avons <strong>pas accès aux moyennes réelles</strong> des autres candidats.{' '}
              Le classement définitif est arrêté par la commission nationale sur <strong>apresmonbac.bj</strong>.
            </p>
          </div>
        </div>
      </div>

      {affectationProbable && (
        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="card p-5 mb-6 bg-gradient-to-r from-royal-700 to-royal-800 !border-transparent text-white flex items-start gap-3"
        >
          <Target size={22} className="text-benin-gold shrink-0 mt-0.5" />
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-300 font-semibold">Le choix où vous avez le plus de chances d'être retenu(e)</p>
            <p className="font-display font-bold text-lg">{affectationProbable.filiere.filiere} — {affectationProbable.filiere.universite}</p>
            <p className="text-sm text-slate-300 mt-1">
              Comme sur apresmonbac.bj, si vous êtes accepté(e) sur plusieurs de vos choix, seul
              le premier de la liste où vous êtes accepté(e) compte réellement. C'est ce que nous
              calculons ici à partir de l'ordre de vos 3 choix.
            </p>
          </div>
        </motion.div>
      )}

      {!strategieRegle.ok && (
        <div className="card p-4 mb-6 bg-amber-50 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400 text-sm flex items-center gap-2">
          <Info size={16} /> {strategieRegle.message}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5 mb-8">
        {computed.map(r => (
          <GaugeStatus
            key={r.filiere.id}
            moyenne={r.moyenne}
            statut={r.proba}
            filiereName={r.filiere.filiere}
            strategie={strategieParFiliereId[r.filiere.id]}
          />
        ))}
      </div>

      {computed.map(r => (
        <div key={r.filiere.id} className="card p-5 mb-5">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
            <h3 className="font-display font-bold">{r.filiere.filiere} — Détail</h3>
            <FaculteBadge type={r.filiere.typeEtablissement} />
          </div>

          <ProbabilityBar proba={r.proba} />

          <div className="overflow-x-auto mt-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-white/10">
                  <th className="py-2 pr-4">Matière</th>
                  <th className="py-2 pr-4">Note</th>
                  <th className="py-2 pr-4">Coefficient</th>
                  <th className="py-2">Note pondérée</th>
                </tr>
              </thead>
              <tbody>
                {r.details.map(d => (
                  <tr key={d.cle} className="border-b border-slate-100 dark:border-royal-800">
                    <td className="py-2 pr-4">{d.matiere}</td>
                    <td className="py-2 pr-4">{d.note}/20</td>
                    <td className="py-2 pr-4">×{d.coeff}</td>
                    <td className="py-2 font-semibold">{d.pondere}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400 mt-3 flex items-center gap-1">
            <Sparkles size={12} /> Sélectivité estimée : {r.proba.selectivite}/100 · Bourses : {r.filiere.quotaBourse} · Aides/FPP : {r.filiere.quotaAide}
          </p>
        </div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="card p-6 mb-5 bg-gradient-to-r from-benin-green to-benin-greenDark !border-transparent text-white flex flex-col sm:flex-row items-center gap-4"
      >
        <Compass size={32} className="text-benin-gold shrink-0" />
        <div className="flex-1 text-center sm:text-left">
          <p className="font-display font-bold text-lg">Pas sûr(e) d'avoir choisi les bonnes filières ?</p>
          <p className="text-sm text-emerald-50/90 mt-0.5">
            Notre Consultation Bourse analyse VOS notes sur les 44 filières de notre base et vous
            propose automatiquement les 3 qui maximisent vos chances de bourse — en tenant compte de votre passion.
          </p>
        </div>
        <Link to="/consultation/saisie" className="btn-gold shrink-0 whitespace-nowrap">
          Essayer (300 FCFA) <ArrowRight size={16} />
        </Link>
      </motion.div>

      <div className="card p-5 bg-slate-50 dark:bg-royal-800/40 text-xs text-slate-500 dark:text-slate-400 flex gap-2">
        <Info size={16} className="shrink-0 mt-0.5" />
        <p>
          Ces probabilités sont calculées par un modèle heuristique (moyenne pondérée officielle +
          indice de sélectivité de la filière), pas par un accès aux moyennes réelles des autres
          candidats. Le classement définitif dépend du nombre total de candidats sur chaque
          filière et est arrêté par la commission nationale de sélection sur apresmonbac.bj.
          Voir la documentation de l'algorithme dans le dépôt (docs/ALGORITHME.md).
        </p>
      </div>
    </div>
  )
}
