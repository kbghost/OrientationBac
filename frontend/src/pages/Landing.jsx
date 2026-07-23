import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ShieldCheck, TrendingUp, Users, GraduationCap, ArrowRight, ChevronDown,
  Calculator, Building2, Briefcase, Heart, Scale, Sparkles, Quote,
} from 'lucide-react'
import HeroSlider from '../components/HeroSlider.jsx'
import CountUp from '../components/CountUp.jsx'
import { FILIERES, UNIVERSITES } from '../data/filieres.js'

const FEATURES = [
  { icon: Sparkles, title: 'Consultation Bourse', text: "Entrez toutes vos notes et votre passion : l'algorithme scanne toutes les filières et vous propose les 3 qui maximisent vos chances de bourse. (300 FCFA)", payant: true },
  { icon: Calculator, title: 'Simulateur de choix', text: "La formule exacte du Guide MESRS appliquée à vos 3 choix, avec probabilités détaillées. 100% gratuit.", gratuit: true },
  { icon: TrendingUp, title: 'Probabilités intelligentes', text: "Un algorithme qui croise votre moyenne et la sélectivité réelle de chaque filière pour estimer vos vraies chances." },
  { icon: Scale, title: 'Comparateur de filières', text: "Mettez jusqu'à 3 filières côte à côte : quotas, matières, débouchés, en un coup d'œil." },
  { icon: Building2, title: 'Annuaire complet', text: "UAC, UP, UNSTIM, UNA : explorez chaque entité, ses quotas et ses conditions d'admission." },
  { icon: Briefcase, title: 'Recherche par métier', text: "Partez d'un métier qui vous fait rêver pour remonter jusqu'à la bonne filière et la bonne série." },
]

const STEPS = [
  { n: '01', title: 'Choisissez votre série', text: 'A1 à G3, DEAT... sélectionnez votre série du BAC.' },
  { n: '02', title: 'Sélectionnez vos 3 choix', text: 'Filtrez par université, secteur ou recherche libre.' },
  { n: '03', title: 'Entrez vos notes', text: 'Le formulaire s\'adapte automatiquement à vos matières.' },
  { n: '04', title: 'Recevez votre stratégie', text: 'Moyenne, probabilités, ordre de choix recommandé, PDF.' },
]

const TESTIMONIALS = [
  { name: 'Chimène A.', bac: 'BAC D — Cotonou', text: "J'ai enfin compris comment mes notes se transforment en moyenne de classement. Le comparateur m'a évité de me tromper de choix 1." },
  { name: 'Rodrigue K.', bac: 'BAC C — Parakou', text: "L'estimation de probabilité m'a aidé à réorganiser mes 3 choix. Résultat : classé sur mon choix 2, exactement comme prédit." },
  { name: 'Aïchatou S.', bac: 'BAC G2 — Abomey-Calavi', text: "Simple, rapide, et enfin en français clair. Le rapport PDF m'a servi à convaincre mes parents du bon choix." },
]

const FAQS = [
  { q: 'Ce site remplace-t-il apresmonbac.bj ?', a: "Non. OrientationBac est un outil indépendant de simulation. Vos choix définitifs doivent impérativement être saisis sur la plateforme officielle apresmonbac.bj." },
  { q: 'Les résultats sont-ils garantis ?', a: "Non, ce sont des estimations basées sur la formule officielle et un modèle de probabilité. Le classement final dépend de tous les candidats et est arrêté par la commission nationale de sélection." },
  { q: "Qu'est-ce qui est gratuit et qu'est-ce qui est payant ?", a: "Le simulateur de choix (jusqu'à 3 filières, calcul de moyenne et probabilités) est 100% gratuit et illimité. Seule la Consultation Bourse — la recherche automatique parmi toutes les filières — coûte 300 FCFA, payable par Mobile Money (MTN ou Moov)." },
  { q: 'Puis-je simuler plusieurs séries ?', a: "Oui, vous pouvez relancer autant de simulations gratuites que vous le souhaitez et consulter l'historique de chacune." },
]

function FaqItem({ item, isOpen, onClick }) {
  return (
    <div className="card card-hover overflow-hidden">
      <button onClick={onClick} className="w-full flex items-center justify-between px-5 py-4 text-left">
        <span className="font-semibold text-sm sm:text-base">{item.q}</span>
        <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <ChevronDown size={18} className="text-slate-400" />
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        className="overflow-hidden"
      >
        <p className="px-5 pb-4 text-sm text-slate-500 dark:text-slate-400">{item.a}</p>
      </motion.div>
    </div>
  )
}

export default function Landing() {
  const [openFaq, setOpenFaq] = useState(0)
  const totalBourses = FILIERES.reduce((s, f) => s + f.quotaBourse, 0)

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-royal-900 via-royal-800 to-royal-600">
        <div className="absolute inset-0 bg-grid-pattern [background-size:22px_22px] opacity-30" />
        <div className="absolute top-[-120px] right-[-80px] w-[380px] h-[380px] rounded-full bg-benin-gold/20 blur-[100px]" />
        <div className="absolute bottom-[-140px] left-[-100px] w-[420px] h-[420px] rounded-full bg-benin-red/15 blur-[110px]" />
        <div className="relative max-w-7xl mx-auto px-6 py-16 sm:py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="badge bg-white/10 text-benin-gold mb-5"
            >
              <ShieldCheck size={14} /> Basé sur le Guide MESRS 2024–2025
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
              className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.1] mb-5 text-white"
            >
              Votre avenir universitaire, <span className="text-benin-gold">calculé avec précision.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}
              className="text-slate-200 max-w-lg mb-8"
            >
              Simulez votre classement, estimez vos chances de bourse et bâtissez une stratégie de
              choix intelligente — en français, en quelques minutes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}
              className="flex flex-wrap gap-3 mb-10"
            >
              <Link to="/onboarding" className="btn-gold">
                Commencer gratuitement <ArrowRight size={18} />
              </Link>
              <a href="#fonctionnalites" className="btn-outline !text-white !border-white/40 hover:!bg-white/10">
                Découvrir les fonctionnalités
              </a>
            </motion.div>

            <div className="grid grid-cols-3 gap-4 max-w-md">
              <div>
                <p className="font-display font-extrabold text-2xl text-white"><CountUp value={FILIERES.length} />+</p>
                <p className="text-xs text-slate-300">Filières référencées</p>
              </div>
              <div>
                <p className="font-display font-extrabold text-2xl text-white"><CountUp value={UNIVERSITES.length} /></p>
                <p className="text-xs text-slate-300">Universités publiques</p>
              </div>
              <div>
                <p className="font-display font-extrabold text-2xl text-white"><CountUp value={totalBourses} /></p>
                <p className="text-xs text-slate-300">Places de bourse suivies</p>
              </div>
            </div>
          </div>

          <HeroSlider />
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="chip bg-royal-100 dark:bg-royal-800 text-royal-700 dark:text-royal-200 border-transparent mx-auto">
            <Sparkles size={12} /> Simple comme 1-2-3-4
          </span>
          <h2 className="font-display font-extrabold text-3xl mt-3">Comment ça marche</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="card card-hover p-5"
            >
              <span className="font-display font-extrabold text-3xl text-royal-200 dark:text-royal-700">{s.n}</span>
              <h3 className="font-display font-bold mt-2">{s.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FONCTIONNALITÉS */}
      <section id="fonctionnalites" className="bg-slate-50 dark:bg-royal-800/30 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display font-extrabold text-3xl">Tout ce qu'il vous faut pour bien choisir</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Une suite d'outils pensée pour les réalités du système d'orientation béninois.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className={`card card-hover p-6 ${f.payant ? 'ring-1 ring-benin-gold/40' : ''}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${f.payant ? 'bg-benin-gold text-royal-900' : 'bg-royal-700 text-benin-gold'}`}>
                    <f.icon size={20} />
                  </div>
                  {f.payant && <span className="chip border-transparent bg-benin-gold text-royal-900">300 FCFA</span>}
                  {f.gratuit && <span className="chip border-transparent bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">Gratuit</span>}
                </div>
                <h3 className="font-display font-bold">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TÉMOIGNAGES */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-3">
          <h2 className="font-display font-extrabold text-3xl">Ils ont simulé, ils ont choisi</h2>
        </div>
        <p className="text-center text-xs text-slate-400 mb-9">Témoignages illustratifs représentant des profils types d'utilisateurs.</p>
        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="card card-hover p-6"
            >
              <Quote size={22} className="text-benin-gold mb-3" />
              <p className="text-sm text-slate-600 dark:text-slate-300">{t.text}</p>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-9 h-9 rounded-full bg-royal-700 text-white flex items-center justify-center text-xs font-bold">
                  {t.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.bac}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 dark:bg-royal-800/30 py-16">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="font-display font-extrabold text-3xl">Questions fréquentes</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, i) => (
              <FaqItem key={item.q} item={item} isOpen={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="max-w-5xl mx-auto px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="card p-10 bg-gradient-to-br from-royal-700 to-royal-900 !border-transparent text-white relative overflow-hidden"
        >
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-benin-gold/20" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-benin-red/20" />
          <GraduationCap size={40} className="mx-auto text-benin-gold mb-4" />
          <h2 className="font-display font-extrabold text-3xl mb-3">Prêt à sécuriser votre orientation ?</h2>
          <p className="text-slate-200 mb-6 max-w-xl mx-auto">
            Rejoignez les bacheliers qui abordent leurs 3 choix avec une vraie stratégie.
          </p>
          <Link to="/onboarding" className="btn-gold">
            Créer ma simulation <ArrowRight size={18} />
          </Link>
          <p className="text-xs text-slate-300 mt-4 flex items-center justify-center gap-1">
            <Users size={14} /> Simulateur 100% gratuit — la Consultation Bourse (recherche complète) est à 300 FCFA.
          </p>
        </motion.div>
      </section>
    </div>
  )
}
