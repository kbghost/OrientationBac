import React, { useEffect, useMemo, useRef } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileDown, RotateCcw, Info, Heart, Trophy, Building2, AlertTriangle, CheckCircle, BookOpen, School } from 'lucide-react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import confetti from 'canvas-confetti'
import { useMatching } from '../../context/MatchingContext.jsx'
import { useSimulation } from '../../context/SimulationContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { matcherFilieresPourBourse } from '../../utils/algorithmeOrientation.js'
import ProbabilityBar from '../../components/ProbabilityBar.jsx'
import FaculteBadge from '../../components/FaculteBadge.jsx'
import StepProgress, { STEPS_CONSULTATION } from '../../components/StepProgress.jsx'
import { getMatiereLabel } from '../../data/bacSeries.js'

const RANG_STYLES = [
  { label: '1ère piste', accent: 'from-benin-green to-benin-greenDark', icon: Trophy, medal: '🥇' },
  { label: '2e piste', accent: 'from-royal-700 to-royal-800', icon: Trophy, medal: '🥈' },
  { label: '3e piste', accent: 'from-benin-goldDark to-amber-700', icon: Trophy, medal: '🥉' },
  { label: '4e piste', accent: 'from-slate-600 to-slate-700', icon: Trophy, medal: '4' },
  { label: '5e piste', accent: 'from-slate-500 to-slate-600', icon: Trophy, medal: '5' },
  { label: '6e piste', accent: 'from-slate-400 to-slate-500', icon: Trophy, medal: '6' },
]

// Encart : Notice méthode heuristique
function HeuristiqueNotice({ serie, totalEligibles }) {
  return (
    <div className="card p-4 mb-6 bg-royal-50 dark:bg-royal-800/40 border-royal-200 dark:border-royal-700 text-sm">
      <div className="flex items-start gap-2">
        <AlertTriangle size={16} className="text-royal-600 dark:text-royal-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-royal-800 dark:text-royal-200 mb-1">
            ⚠️ Méthode heuristique — Résultats indicatifs, non garantis
          </p>
          <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
            Ces résultats sont calculés par un <strong>modèle probabiliste heuristique</strong> qui croise
            votre moyenne pondérée officielle (formule Guide MESRS) avec un indice de sélectivité estimé
            pour chaque filière. Nous n'avons <strong>pas accès aux moyennes réelles</strong> des autres candidats.
            Le classement définitif dépend de tous les candidats et est arrêté par la{' '}
            <strong>commission nationale de sélection (apresmonbac.bj)</strong>.
            Les probabilités affichées sont des estimations orientatives pour vous aider à prioriser
            — elles ne constituent pas une garantie d'admission.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
            Série {serie} · {totalEligibles} filières analysées · Formule : moyenne pondérée + sélectivité + cohérence série/secteur
          </p>
        </div>
      </div>
    </div>
  )
}

// Mini-carte pour les facultés conseillées
function FaculteConseilleeCard({ piste, role }) {
  const isClassique = role === 'classique'
  return (
    <div className={`rounded-xl border p-3 flex items-start gap-2.5 ${
      isClassique
        ? 'bg-royal-50 dark:bg-royal-900/30 border-royal-200 dark:border-royal-700'
        : 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
    }`}>
      {isClassique
        ? <School size={14} className="text-royal-600 dark:text-royal-400 shrink-0 mt-0.5" />
        : <BookOpen size={14} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
      }
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className={`text-[9px] font-bold uppercase tracking-wider ${
            isClassique ? 'text-royal-600 dark:text-royal-400' : 'text-emerald-600 dark:text-emerald-400'
          }`}>
            {isClassique ? 'Faculté Classique ✓ Guide MESRS' : 'École Professionnelle'}
          </span>
        </div>
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate leading-tight">
          {piste.filiere.filiere}
        </p>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
          {piste.filiere.etablissement} · {piste.filiere.universite}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-[10px] font-bold ${
            piste.proba.statut === 'bourse' ? 'text-emerald-600 dark:text-emerald-400' :
            piste.proba.statut === 'aide' ? 'text-amber-600 dark:text-amber-400' :
            'text-red-500 dark:text-red-400'
          }`}>
            Bourse {piste.proba.probBourse}% · Aide {piste.proba.probAide}%
          </span>
          <span className="text-[10px] text-slate-400">Moy. {piste.moyenne.toFixed(2)}/20</span>
        </div>
      </div>
    </div>
  )
}

export default function ConsultationResultats() {
  const { serie, lv1, lv2, notes, passion, reveDetail, isPaid, resultats, setResultats, reset } = useMatching()
  const { enregistrerDansHistorique } = useSimulation()
  const { user, updateProfile } = useAuth()
  const hasFiredConfetti = useRef(false)
  const hasMarkedPremium = useRef(false)
  const hasSaved = useRef(false)

  const matching = useMemo(() => {
    if (!serie || Object.keys(notes).length === 0) return null
    return matcherFilieresPourBourse(serie, notes, passion || null, lv1, lv2)
  }, [serie, lv1, lv2, notes, passion])

  useEffect(() => {
    if (matching && matching.top6.length > 0 && !hasSaved.current) {
      hasSaved.current = true
      setResultats(matching)
      enregistrerDansHistorique({
        type: 'consultation',
        serie,
        filieres: matching.top6.map(t => ({ nom: t.filiere.filiere, universite: t.filiere.universite, moyenne: t.moyenne, statut: t.proba.statut })),
      })
    }
  }, [matching, serie, setResultats, enregistrerDansHistorique])

  useEffect(() => {
    if (!hasMarkedPremium.current && isPaid && user && !user.isPremium) {
      hasMarkedPremium.current = true
      updateProfile({ isPremium: true })
    }
  }, [isPaid, user, updateProfile])

  useEffect(() => {
    if (!hasFiredConfetti.current && matching?.top6.some(t => t.proba.statut === 'bourse')) {
      hasFiredConfetti.current = true
      confetti({ particleCount: 140, spread: 90, origin: { y: 0.3 }, colors: ['#0a6b3d', '#fcd116', '#e8112d'] })
    }
  }, [matching])

  if (!isPaid) return <Navigate to="/consultation/paywall" replace />
  if (!matching) return <Navigate to="/consultation/saisie" replace />

  const downloadPdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('OrientationBac — Consultation Bourse', 14, 18)
    doc.setFontSize(10)
    doc.text(`Série : ${serie}${passion ? ` · Passion : ${passion}` : ''}`, 14, 26)
    doc.setFontSize(8)
    doc.text('MÉTHODE HEURISTIQUE — Résultats indicatifs, non garantis. Le classement dépend de la commission nationale.', 14, 32)
    if (matching.messagePassion) {
      doc.text(doc.splitTextToSize(matching.messagePassion, 180), 14, 39)
    }

    let y = 50
    matching.top6.forEach((r, idx) => {
      doc.setFontSize(12)
      doc.text(`${idx + 1}. ${r.filiere.filiere} (${r.filiere.universite})`, 14, y)
      doc.setFontSize(10)
      doc.text(`Moyenne estimée : ${r.moyenne.toFixed(2)}/20 — ${r.proba.label}`, 14, y + 6)
      doc.text(`Bourse: ${r.proba.probBourse}% | Aide/FPP: ${r.proba.probAide}% | Payant: ${r.proba.probPayant}%`, 14, y + 12)

      if (r.facultesConseillees && r.facultesConseillees.length > 0) {
        doc.setFontSize(9)
        doc.text('Facultés complémentaires conseillées (Guide MESRS) :', 14, y + 18)
        r.facultesConseillees.forEach((fc, fi) => {
          doc.text(`  ${fi + 1}. [${fc.role === 'classique' ? 'Classique' : 'Professionnelle'}] ${fc.filiere.filiere} — ${fc.filiere.etablissement}`, 14, y + 24 + fi * 5)
        })
      }

      autoTable(doc, {
        startY: y + (r.facultesConseillees?.length > 0 ? 36 : 22),
        head: [['Matière', 'Note', 'Coefficient', 'Note pondérée']],
        body: r.details.map(d => [d.matiere, d.note, d.coeff, d.pondere]),
        theme: 'grid',
        styles: { fontSize: 9 },
        margin: { left: 14 },
      })
      y = doc.lastAutoTable.finalY + 14
    })

    doc.setFontSize(8)
    doc.text('Estimation indicative basée sur vos notes — le classement définitif dépend de la commission nationale de sélection.', 14, 285)
    doc.save('consultation-bourse-orientation-benin.pdf')
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <StepProgress current="resultats" steps={STEPS_CONSULTATION} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl">
            Vos 6 pistes de bourse
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Série {serie} · {matching.totalEligibles} filières analysées
            {reveDetail && <> · Rêve : « {reveDetail} »</>}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadPdf} className="btn-primary !px-4"><FileDown size={18} /> PDF</button>
          <Link to="/consultation/saisie" onClick={reset} className="btn-outline !px-4"><RotateCcw size={18} /> Nouvelle consultation</Link>
        </div>
      </div>

      {/* Notice méthode heuristique bien visible */}
      <HeuristiqueNotice serie={serie} totalEligibles={matching.totalEligibles} />

      {matching.messagePassion && (
        <div className="card p-4 mb-6 bg-royal-50 dark:bg-white/5 text-sm flex items-start gap-2">
          <Heart size={16} className="text-benin-red shrink-0 mt-0.5" />
          <p>{matching.messagePassion}</p>
        </div>
      )}

      {matching.couvertureLimitee && (
        <div className="card p-4 mb-6 bg-amber-50 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400 text-sm flex items-center gap-2">
          <Info size={16} /> Couverture limitée pour cette série dans notre base actuelle ({matching.totalEligibles} filière(s) analysée(s)). Les résultats ci-dessous restent les meilleurs disponibles.
        </div>
      )}

      {/* Encart explicatif sur les 6 pistes + 2 facultés */}
      <div className="card p-4 mb-6 bg-gradient-to-r from-royal-50 to-emerald-50 dark:from-royal-900/30 dark:to-emerald-900/20 border-royal-100 dark:border-royal-800 flex items-start gap-3">
        <CheckCircle size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-bold text-slate-800 dark:text-slate-200 mb-1">
            6 pistes classées + 2 facultés complémentaires par piste
          </p>
          <p className="text-slate-600 dark:text-slate-400 text-xs">
            Conformément à la recommandation du <strong>Guide MESRS (p.9)</strong>, chaque piste est accompagnée
            de 2 facultés complémentaires : une <span className="text-royal-600 dark:text-royal-400 font-semibold">Faculté Classique</span>{' '}
            et une <span className="text-emerald-600 dark:text-emerald-400 font-semibold">École Professionnelle</span>{' '}
            dans un secteur proche. Cela vous permet de constituer une liste de vœux solide et diversifiée.
          </p>
        </div>
      </div>

      <div className="space-y-8">
        {matching.top6.map((r, idx) => {
          const style = RANG_STYLES[idx] || RANG_STYLES[5]
          const Icon = style.icon
          return (
            <motion.div
              key={r.filiere.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="card overflow-hidden"
            >
              {/* En-tête de la piste */}
              <div className={`bg-gradient-to-r ${style.accent} text-white p-5 flex items-center justify-between flex-wrap gap-2`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg font-bold">
                    {typeof style.medal === 'string' && style.medal.length > 1 ? style.medal : style.medal}
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-white/70 font-semibold">{style.label}</p>
                    <p className="font-display font-extrabold text-xl">{r.filiere.filiere}</p>
                    <p className="text-sm text-white/80 flex items-center gap-1"><Building2 size={13} /> {r.filiere.universite} — {r.filiere.etablissement}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-display font-extrabold text-2xl">{r.moyenne.toFixed(2)}/20</span>
                  <FaculteBadge type={r.filiere.typeEtablissement} />
                </div>
              </div>

              <div className="p-5 space-y-5">
                {r.passionMatch && (
                  <span className="chip border-transparent bg-red-50 dark:bg-red-900/10 text-benin-red">
                    <Heart size={11} className="fill-benin-red" /> Aligné avec votre passion
                  </span>
                )}

                {/* Barres de probabilité améliorées */}
                <ProbabilityBar proba={r.proba} />

                {/* Tableau des notes */}
                <div className="overflow-x-auto">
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
                <p className="text-xs text-slate-400">
                  Bourses : {r.filiere.quotaBourse} · Aides/FPP : {r.filiere.quotaAide} · Sélectivité estimée : {r.proba.selectivite}/100
                </p>

                {/* 2 Facultés complémentaires conseillées */}
                {r.facultesConseillees && r.facultesConseillees.length > 0 && (
                  <div className="border-t border-slate-100 dark:border-white/10 pt-4">
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                      <Building2 size={12} />
                      Facultés complémentaires conseillées par le ministère (Guide MESRS p.9)
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {r.facultesConseillees.map((fc, fi) => (
                        <FaculteConseilleeCard key={fc.filiere.id} piste={fc} role={fc.role} />
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2">
                      💡 Le Guide recommande d'inclure au moins une Faculté Classique dans vos 3 choix finaux.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Note de bas de page — méthode et limites */}
      <div className="card p-5 mt-6 bg-slate-50 dark:bg-royal-800/40 text-xs text-slate-500 dark:text-slate-400 flex gap-2">
        <Info size={16} className="shrink-0 mt-0.5" />
        <p>
          <strong>Rappel méthode :</strong> Classement obtenu en croisant votre moyenne pondérée officielle
          (formule Guide MESRS, matières fondamentales × coefficients de votre série) avec la sélectivité
          estimée de chaque filière, sur les {matching.totalEligibles} filières où toutes vos
          matières de classement étaient disponibles pour la série {serie}.{' '}
          <strong>Ce n'est pas une garantie d'admission</strong> — le classement réel est décidé par la
          commission nationale sur la base de toutes les candidatures reçues sur apresmonbac.bj.
          Voir docs/ALGORITHME.md pour le détail complet de la méthode.
        </p>
      </div>
    </div>
  )
}
