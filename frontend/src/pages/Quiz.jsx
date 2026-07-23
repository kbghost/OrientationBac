import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Wand2, RotateCcw, ArrowRight, Briefcase, Sparkles, GraduationCap } from 'lucide-react'
import { QUESTIONS } from '../data/quiz.js'
import { FILIERES } from '../data/filieres.js'
import { useMatching } from '../context/MatchingContext.jsx'

const SECTEUR_BLURBS = {
  'Santé': "Vous avez le sens du soin et de l'attention aux autres.",
  'Numérique & Ingénierie': "Vous aimez comprendre comment les choses fonctionnent et les améliorer.",
  'Droit & Administration': "Vous avez le sens de l'organisation, des règles et de la justice.",
  'Économie, Gestion & Finance': "Vous avez l'esprit entrepreneur et le sens du chiffre.",
  'Agriculture & Agronomie': "Vous aimez la nature et le travail concret sur le terrain.",
  'Lettres, Langues & Communication': "Vous avez le goût des mots, des langues et des idées.",
  'Sciences & Enseignement': "Vous aimez comprendre, expliquer et transmettre.",
  'Architecture & BTP': "Vous avez le sens de l'espace et l'envie de construire du concret.",
  'Environnement & Eau': "Vous vous sentez concerné(e) par la nature et les ressources naturelles.",
}

export default function Quiz() {
  const [step, setStep] = useState(0)
  const [scores, setScores] = useState({})
  const [finished, setFinished] = useState(false)
  const navigate = useNavigate()
  const { setPassion } = useMatching()

  const question = QUESTIONS[step]
  const progress = Math.round((step / QUESTIONS.length) * 100)

  const handleAnswer = (option) => {
    setScores(prev => {
      const next = { ...prev }
      option.secteurs.forEach(s => { next[s] = (next[s] || 0) + 1 })
      return next
    })
    setTimeout(() => {
      if (step + 1 >= QUESTIONS.length) setFinished(true)
      else setStep(s => s + 1)
    }, 250)
  }

  const resultat = useMemo(() => {
    const entries = Object.entries(scores).sort((a, b) => b[1] - a[1])
    return entries[0]?.[0] || null
  }, [scores])

  const exemples = useMemo(() => (resultat ? FILIERES.filter(f => f.secteur === resultat).slice(0, 3) : []), [resultat])

  const recommencer = () => {
    setStep(0)
    setScores({})
    setFinished(false)
  }

  const essayerConsultation = () => {
    if (resultat) setPassion(resultat)
    navigate('/consultation/saisie')
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="text-center mb-8">
        <span className="chip border-transparent bg-royal-100 dark:bg-white/10 text-royal-700 dark:text-royal-200 mx-auto">
          <Wand2 size={12} /> Test rapide, 6 questions
        </span>
        <h1 className="font-display font-extrabold text-3xl mt-3">Quel domaine vous correspond ?</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Répondez simplement, sans réfléchir trop longtemps : la première réponse est souvent la bonne.</p>
      </div>

      {!finished && (
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden mb-8">
          <motion.div className="h-full bg-benin-gold rounded-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
        </div>
      )}

      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.div
            key={question.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3 }}
            className="card p-6"
          >
            <p className="text-xs text-slate-400 mb-1">Question {step + 1} / {QUESTIONS.length}</p>
            <h2 className="font-display font-bold text-xl mb-5">{question.texte}</h2>
            <div className="space-y-2.5">
              {question.options.map((opt, i) => (
                <motion.button
                  key={i}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAnswer(opt)}
                  className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 dark:border-white/10 hover:border-benin-gold hover:bg-amber-50 dark:hover:bg-amber-900/10 transition text-sm font-medium"
                >
                  {opt.texte}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="resultat"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card overflow-hidden"
          >
            <div className="bg-gradient-to-r from-royal-900 via-royal-800 to-royal-700 p-7 text-center text-white">
              <Sparkles size={30} className="mx-auto text-benin-gold mb-2" />
              <p className="text-xs uppercase tracking-wide text-slate-300 font-semibold">Votre domaine recommandé</p>
              <p className="font-display font-extrabold text-2xl mt-1">{resultat}</p>
              <p className="text-sm text-slate-200 mt-2 max-w-sm mx-auto">{SECTEUR_BLURBS[resultat]}</p>
            </div>

            <div className="p-6">
              {exemples.length > 0 && (
                <div className="mb-6">
                  <p className="label-field mb-2">Quelques filières de ce domaine dans notre base</p>
                  <div className="space-y-2">
                    {exemples.map(f => (
                      <div key={f.id} className="flex items-center gap-2 text-sm p-3 rounded-xl surface-muted">
                        <GraduationCap size={16} className="text-royal-500 shrink-0" />
                        <span className="truncate">{f.filiere} <span className="text-slate-400">— {f.universite}</span></span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <button onClick={essayerConsultation} className="btn-gold w-full">
                  Trouver ma bourse dans ce domaine <ArrowRight size={16} />
                </button>
                <Link to={`/debouches-pro?secteur=${encodeURIComponent(resultat || '')}`} className="btn-outline w-full">
                  <Briefcase size={16} /> Voir tous les métiers
                </Link>
              </div>
              <button onClick={recommencer} className="btn-ghost w-full mt-3">
                <RotateCcw size={14} /> Refaire le test
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
