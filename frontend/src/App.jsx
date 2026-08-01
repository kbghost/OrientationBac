import React, { Suspense, lazy } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import BottomNav from './components/BottomNav.jsx'
import PageTransition from './components/PageTransition.jsx'
import PageSkeleton from './components/PageSkeleton.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'

const Landing = lazy(() => import('./pages/Landing.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Saisie = lazy(() => import('./pages/simulateur/Saisie.jsx'))
const Resultats = lazy(() => import('./pages/simulateur/Resultats.jsx'))
const ConsultationSaisie = lazy(() => import('./pages/consultation/Saisie.jsx'))
const ConsultationPaywall = lazy(() => import('./pages/consultation/Paywall.jsx'))
const ConsultationResultats = lazy(() => import('./pages/consultation/Resultats.jsx'))
const Universites = lazy(() => import('./pages/Universites.jsx'))
const DebouchesPro = lazy(() => import('./pages/DebouchesPro.jsx'))
const Quiz = lazy(() => import('./pages/Quiz.jsx'))
const Historique = lazy(() => import('./pages/Historique.jsx'))
const Comparateur = lazy(() => import('./pages/Comparateur.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App() {
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1 pb-20 md:pb-0">
        <Suspense fallback={<PageSkeleton />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
              <Route path="/onboarding" element={<PageTransition><Landing /></PageTransition>} />
              <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
              <Route path="/simulateur/saisie" element={<PageTransition><Saisie /></PageTransition>} />
              <Route path="/simulateur/resultats" element={<PageTransition><Resultats /></PageTransition>} />
              <Route path="/consultation/saisie" element={<PageTransition><ConsultationSaisie /></PageTransition>} />
              <Route path="/consultation/paywall" element={<PageTransition><ConsultationPaywall /></PageTransition>} />
              <Route path="/consultation/resultats" element={<PageTransition><ConsultationResultats /></PageTransition>} />
              <Route path="/universites" element={<PageTransition><Universites /></PageTransition>} />
              <Route path="/debouches-pro" element={<PageTransition><DebouchesPro /></PageTransition>} />
              <Route path="/quiz" element={<PageTransition><Quiz /></PageTransition>} />
              <Route path="/historique" element={<PageTransition><Historique /></PageTransition>} />
              <Route path="/comparateur" element={<PageTransition><Comparateur /></PageTransition>} />
              <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>
      <Footer />
      <BottomNav />
    </div>
  )
}
