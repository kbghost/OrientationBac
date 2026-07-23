import React, { Suspense, lazy } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import BottomNav from './components/BottomNav.jsx'
import PageTransition from './components/PageTransition.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import PageSkeleton from './components/PageSkeleton.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import { useAuth } from './context/AuthContext.jsx'

const Landing = lazy(() => import('./pages/Landing.jsx'))
const Onboarding = lazy(() => import('./pages/Onboarding.jsx'))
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
const Profil = lazy(() => import('./pages/Profil.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

function Home() {
  const { user } = useAuth()
  if (user) return <Navigate to="/dashboard" replace />
  return <Landing />
}

export default function App() {
  const location = useLocation()
  const { user } = useAuth()

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Navbar />
      <main className={`flex-1 ${user ? 'pb-20 md:pb-0' : ''}`}>
        <Suspense fallback={<PageSkeleton />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<PageTransition><Home /></PageTransition>} />
              <Route path="/onboarding" element={<PageTransition><Onboarding /></PageTransition>} />
              <Route path="/dashboard" element={<ProtectedRoute><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
              <Route path="/simulateur/saisie" element={<ProtectedRoute><PageTransition><Saisie /></PageTransition></ProtectedRoute>} />
              <Route path="/simulateur/resultats" element={<ProtectedRoute><PageTransition><Resultats /></PageTransition></ProtectedRoute>} />
              <Route path="/consultation/saisie" element={<ProtectedRoute><PageTransition><ConsultationSaisie /></PageTransition></ProtectedRoute>} />
              <Route path="/consultation/paywall" element={<ProtectedRoute><PageTransition><ConsultationPaywall /></PageTransition></ProtectedRoute>} />
              <Route path="/consultation/resultats" element={<ProtectedRoute><PageTransition><ConsultationResultats /></PageTransition></ProtectedRoute>} />
              <Route path="/universites" element={<ProtectedRoute><PageTransition><Universites /></PageTransition></ProtectedRoute>} />
              <Route path="/debouches-pro" element={<ProtectedRoute><PageTransition><DebouchesPro /></PageTransition></ProtectedRoute>} />
              <Route path="/quiz" element={<ProtectedRoute><PageTransition><Quiz /></PageTransition></ProtectedRoute>} />
              <Route path="/historique" element={<ProtectedRoute><PageTransition><Historique /></PageTransition></ProtectedRoute>} />
              <Route path="/comparateur" element={<ProtectedRoute><PageTransition><Comparateur /></PageTransition></ProtectedRoute>} />
              <Route path="/profil" element={<ProtectedRoute><PageTransition><Profil /></PageTransition></ProtectedRoute>} />
              <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>
      <Footer />
      {user && <BottomNav />}
    </div>
  )
}
