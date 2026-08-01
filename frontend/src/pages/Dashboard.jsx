import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { GraduationCap, Calculator, Building2, Briefcase, ArrowRight, Sparkles, Wand2, History, Gift, Target, TrendingUp, Info } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useSimulation } from '../context/SimulationContext.jsx'
import SeriesSelect from '../components/SeriesSelect.jsx'
import StatCard from '../components/StatCard.jsx'
import { FILIERES, UNIVERSITES } from '../data/filieres.js'

// Mapping des séries vers les secteurs prioritaires et les filières à mettre en avant
const SERIE_HIGHLIGHTS = {
  'G2': {
    secteurs: ['Économie, Gestion & Finance', 'Droit & Administration'],
    label: 'Gestion & Comptabilité',
    color: 'text-amber-700 dark:text-amber-400',
    bgLight: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-700',
    tip: "Votre série G2 est particulièrement bien adaptée aux filières de gestion, comptabilité, banque et finance.",
  },
  'G3': {
    secteurs: ['Économie, Gestion & Finance', 'Droit & Administration'],
    label: 'Commerce & Finance',
    color: 'text-amber-700 dark:text-amber-400',
    bgLight: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-700',
    tip: "Votre série G3 ouvre des portes vers le commerce, le marketing et les sciences économiques.",
  },
  'G1': {
    secteurs: ['Droit & Administration', 'Lettres, Langues & Communication'],
    label: 'Administration & Droit',
    color: 'text-blue-700 dark:text-blue-400',
    bgLight: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-700',
    tip: "Votre série G1 (Techniques Administratives) est idéale pour les filières d'administration, de droit et de communication.",
  },
  'C': {
    secteurs: ['Numérique & Ingénierie', 'Santé', 'Sciences & Enseignement'],
    label: 'Sciences & Ingénierie',
    color: 'text-royal-700 dark:text-royal-300',
    bgLight: 'bg-royal-50 dark:bg-royal-900/20',
    border: 'border-royal-200 dark:border-royal-700',
    tip: "Votre série C (Maths-Physique) vous ouvre les meilleures filières scientifiques : informatique, médecine, ingénierie.",
  },
  'D': {
    secteurs: ['Santé', 'Agriculture & Agronomie', 'Sciences & Enseignement'],
    label: 'Santé & Sciences du Vivant',
    color: 'text-emerald-700 dark:text-emerald-400',
    bgLight: 'bg-emerald-50 dark:bg-emerald-900/20',
    border: 'border-emerald-200 dark:border-emerald-700',
    tip: "Votre série D (Maths-SVT) est la porte d'entrée principale vers la médecine, la pharmacie, l'agronomie.",
  },
  'A1': {
    secteurs: ['Lettres, Langues & Communication', 'Droit & Administration'],
    label: 'Lettres & Langues',
    color: 'text-purple-700 dark:text-purple-400',
    bgLight: 'bg-purple-50 dark:bg-purple-900/20',
    border: 'border-purple-200 dark:border-purple-700',
    tip: "Votre série A1 est recommandée pour les filières de lettres, langues, droit et administration.",
  },
  'A2': {
    secteurs: ['Lettres, Langues & Communication', 'Droit & Administration'],
    label: 'Lettres & Langues',
    color: 'text-purple-700 dark:text-purple-400',
    bgLight: 'bg-purple-50 dark:bg-purple-900/20',
    border: 'border-purple-200 dark:border-purple-700',
    tip: "Votre série A2 vous oriente naturellement vers les lettres modernes, le journalisme, la communication.",
  },
  'B': {
    secteurs: ['Économie, Gestion & Finance', 'Droit & Administration', 'Sciences & Enseignement'],
    label: 'Économie & Sciences Sociales',
    color: 'text-teal-700 dark:text-teal-400',
    bgLight: 'bg-teal-50 dark:bg-teal-900/20',
    border: 'border-teal-200 dark:border-teal-700',
    tip: "Votre série B (Sciences Économiques) est polyvalente : économie, gestion, droit, sciences sociales.",
  },
  'E': {
    secteurs: ['Numérique & Ingénierie', 'Architecture & BTP'],
    label: 'Sciences Techniques',
    color: 'text-indigo-700 dark:text-indigo-400',
    bgLight: 'bg-indigo-50 dark:bg-indigo-900/20',
    border: 'border-indigo-200 dark:border-indigo-700',
    tip: "Votre série E (Sciences Industrielles) est adaptée au génie civil, électrique et aux formations d'ingénieur.",
  },
}

const TILES_BASE = [
  { to: '/simulateur/saisie', icon: Calculator, title: 'Choisir mes filières', badge: 'Gratuit', badgeStyle: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400', text: "Choisissez jusqu'à 3 filières, entrez vos notes et voyez tout de suite vos chances d'y entrer.", accent: 'bg-royal-700 text-benin-gold', link: 'Commencer', priority: 0 },
  { to: '/quiz', icon: Wand2, title: "Test d'orientation", badge: 'Nouveau', badgeStyle: 'bg-royal-100 dark:bg-royal-800 text-royal-700 dark:text-royal-200', text: "Vous ne savez pas quoi choisir ? Répondez à 6 questions simples pour découvrir le domaine qui vous correspond.", accent: 'bg-benin-red text-white', link: 'Faire le test', priority: 1 },
  { to: '/universites', icon: Building2, title: 'Explorer les universités', text: "Parcourez UAC, UP, UNSTIM, UNA et leurs écoles : places disponibles et conditions d'entrée.", accent: 'bg-benin-green text-white', link: 'Découvrir', priority: 2 },
  { to: '/debouches-pro', icon: Briefcase, title: 'Recherche par métier', text: "Partez d'un métier qui vous intéresse pour découvrir la filière et la série du BAC recommandée.", accent: 'bg-benin-gold text-royal-900', link: 'Rechercher', priority: 3 },
]

export default function Dashboard() {
  const { user, updateProfile } = useAuth()
  const { serie, setSerie, historique } = useSimulation()

  const prenomRaw = user?.prenom || user?.name?.split(' ')[0] || 'Bachelier(ère)'
  const prenomAffiche = prenomRaw.charAt(0).toUpperCase() + prenomRaw.slice(1).toLowerCase()

  const serieActive = serie || user?.bacSerie || null
  const serieInfo = serieActive ? SERIE_HIGHLIGHTS[serieActive] : null

  // Filières prioritaires selon la série sélectionnée (top 3 en pertinence)
  const filieresPrioritaires = useMemo(() => {
    if (!serieActive || !serieInfo) return []
    return FILIERES.filter(f =>
      f.bacRecommande.includes(serieActive) &&
      serieInfo.secteurs.some(s => f.secteur === s) &&
      f.modeEntree === 'Classement'
    ).slice(0, 3)
  }, [serieActive, serieInfo])

  const handleSerieChange = (val) => {
    setSerie(val)
    updateProfile({ bacSerie: val })
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 pb-24 md:pb-10">
      {/* En-tête : Bienvenue + Sélecteur de série */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold tracking-wider uppercase">Bienvenue,</p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-royal-900 dark:text-white mt-0.5">
            {prenomAffiche}
          </h1>
          {user?.bacSerie && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Série <span className="font-semibold text-royal-700 dark:text-royal-300">{user.bacSerie}</span>
            </p>
          )}
        </motion.div>

        {/* Sélecteur de série — met à jour les cartes en dessous */}
        <div className="w-full sm:w-96">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 block uppercase tracking-wider">
            Votre série du BAC
          </label>
          <SeriesSelect value={serieActive || ''} onChange={handleSerieChange} />
          <p className="text-[11px] text-slate-400 mt-1.5">
            {serieActive
              ? `✓ Suggestions adaptées à votre série ${serieActive} ci-dessous.`
              : 'Choisissez votre série pour adapter les propositions à votre profil.'}
          </p>
        </div>
      </div>

      {/* Encart de mise en avant selon la série */}
      <AnimatePresence>
        {serieInfo && (
          <motion.div
            key={serieActive}
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden mb-8"
          >
            <div className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center gap-3 ${serieInfo.bgLight} ${serieInfo.border}`}>
              <div className="flex items-center gap-2 shrink-0">
                <TrendingUp size={18} className={serieInfo.color} />
                <span className={`text-sm font-bold ${serieInfo.color}`}>
                  Série {serieActive} — {serieInfo.label}
                </span>
              </div>
              <span className="hidden sm:block w-px h-4 bg-current opacity-20" />
              <p className="text-sm text-slate-600 dark:text-slate-300 flex-1">
                {serieInfo.tip}
              </p>
              {filieresPrioritaires.length > 0 && (
                <div className="flex flex-wrap gap-1.5 sm:shrink-0">
                  {filieresPrioritaires.map(f => (
                    <span
                      key={f.id}
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${serieInfo.bgLight} ${serieInfo.border} ${serieInfo.color}`}
                    >
                      {f.filiere.length > 25 ? f.filiere.slice(0, 25) + '…' : f.filiere}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bannière vedette — Consultation Bourse (payant) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="card overflow-hidden mb-8 relative"
      >
        <div className="bg-gradient-to-r from-royal-900 via-royal-800 to-royal-700 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-benin-gold/20 blur-[70px]" />
          <div className="w-16 h-16 rounded-2xl bg-benin-gold text-royal-900 flex items-center justify-center shrink-0 relative">
            <Target size={30} />
          </div>
          <div className="flex-1 text-center sm:text-left relative">
            <span className="chip border-transparent bg-benin-gold text-royal-900 mb-2">
              <Sparkles size={11} /> Trouver ma bourse
            </span>
            <h2 className="font-display font-extrabold text-2xl text-white">Trouver ma bourse</h2>
            <p className="text-sm text-slate-200 mt-1 max-w-xl">
              Donnez toutes vos notes et votre domaine préféré : nous cherchons pour vous, parmi
              les {FILIERES.length} filières de notre base, les{' '}
              <strong className="text-benin-gold">6 meilleures chances</strong> de bourse ou d'aide de l'État.
            </p>
          </div>
          <Link to="/consultation/saisie" className="btn-gold shrink-0 relative whitespace-nowrap">
            Commencer <ArrowRight size={16} />
          </Link>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid sm:grid-cols-4 gap-4 mb-10">
        <StatCard icon={GraduationCap} label="Filières dans la base" value={FILIERES.length} accent="royal" />
        <StatCard icon={Building2} label="Universités publiques" value={UNIVERSITES.length} accent="green" />
        <StatCard icon={History} label="Recherches faites" value={historique.length} accent="gold" />
        <StatCard icon={Sparkles} label="Votre statut" value={user?.isPremium ? 'Premium' : 'Gratuit'} accent="royal" />
      </div>

      {/* Cartes fonctionnalités — réordonnées selon la série si applicable */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <h2 className="font-display font-bold text-lg">Outils disponibles</h2>
          {serieActive && (
            <span className="chip border-transparent bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 text-[10px]">
              <Info size={10} /> Adaptés à la série {serieActive}
            </span>
          )}
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {TILES_BASE.map((t, i) => (
            <motion.div key={t.to} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
              <Link to={t.to} className="card p-6 hover:shadow-glow transition group h-full block">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${t.accent}`}>
                    <t.icon size={22} />
                  </div>
                  {t.badge && (
                    <span className={`chip border-transparent ${t.badgeStyle}`}><Gift size={11} /> {t.badge}</span>
                  )}
                </div>
                <h3 className="font-display font-bold text-xl mb-1">{t.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{t.text}</p>
                {/* Indication de compatibilité série */}
                {serieActive && t.to === '/simulateur/saisie' && serieInfo && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mb-2 font-semibold">
                    ✓ {filieresPrioritaires.length} filières prioritaires pour la série {serieActive}
                  </p>
                )}
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-royal-700 dark:text-royal-300 group-hover:gap-2 transition-all">
                  {t.link} <ArrowRight size={16} />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400 flex-wrap">
        <History size={14} /> Retrouvez toutes vos recherches précédentes dans
        <Link to="/historique" className="text-royal-600 dark:text-royal-300 font-semibold hover:underline">l'historique</Link>
        · Comparez des filières dans le
        <Link to="/comparateur" className="text-royal-600 dark:text-royal-300 font-semibold hover:underline">comparateur</Link>
      </div>
    </div>
  )
}
