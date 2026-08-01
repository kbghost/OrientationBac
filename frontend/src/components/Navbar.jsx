import React, { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Sun, Moon, Menu, X, Search, Wand2, History, Scale, LogIn, Sparkles } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import Logo from './Logo.jsx'
import ProfileMenu from './ProfileMenu.jsx'
import CommandPalette from './CommandPalette.jsx'

const links = [
  { to: '/dashboard', label: 'Tableau de bord' },
  { to: '/simulateur/saisie', label: 'Simulateur' },
  { to: '/universites', label: 'Universités' },
  { to: '/debouches-pro', label: 'Débouchés Pro' },
]

const quickLinks = [
  { to: '/comparateur', icon: Scale, label: 'Comparateur' },
  { to: '/quiz', icon: Wand2, label: "Test d'orientation" },
  { to: '/historique', icon: History, label: 'Historique' },
]

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 bg-white/85 dark:bg-royal-900/85 backdrop-blur-md border-b transition-shadow ${
        scrolled ? 'border-slate-200 dark:border-white/10 shadow-sm' : 'border-transparent'
      }`}
    >
      <div className="bg-benin-gold text-royal-900 text-[11px] sm:text-xs text-center py-1.5 font-semibold px-4">
        Conçu gratuitement par <strong className="font-extrabold uppercase">Kabirou Koulika</strong> | WhatsApp : <a href="https://wa.me/2290148767294" className="underline font-bold" target="_blank" rel="noreferrer">+229 01 48 76 72 94</a> | <a href="mailto:kabiroukoulika@gmail.com" className="underline font-bold">Email</a>
      </div>
      <div className="flag-bar h-[3px] w-full" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2.5 font-display font-extrabold text-lg text-royal-900 dark:text-white shrink-0">
          <Logo size={34} />
          <span className="hidden xs:inline">Orientation<span className="text-benin-goldDark dark:text-benin-gold">Bac</span></span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-semibold transition ${
                  isActive
                    ? 'bg-royal-700 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <div className="w-px h-5 bg-slate-200 dark:bg-white/10 mx-1" />
          {quickLinks.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              title={l.label}
              className={({ isActive }) =>
                `p-2 rounded-lg transition ${isActive ? 'text-benin-red' : 'text-slate-500 dark:text-slate-400 hover:text-benin-red'}`
              }
            >
              <l.icon size={18} />
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/consultation/saisie"
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-benin-gold hover:bg-benin-goldDark text-royal-900 text-xs font-bold px-3 py-2 transition"
          >
            <Sparkles size={14} /> Consultation Bourse
          </Link>

          <button
            onClick={() => setPaletteOpen(true)}
            className="hidden sm:flex items-center gap-2 text-xs text-slate-400 border border-slate-200 dark:border-white/10 rounded-lg px-2.5 py-1.5 hover:border-royal-400 dark:hover:border-white/25 transition"
          >
            <Search size={14} /> Rechercher
            <kbd className="text-[10px] font-semibold border border-slate-300 dark:border-white/15 rounded px-1">⌘K</kbd>
          </button>
          <button onClick={() => setPaletteOpen(true)} className="sm:hidden p-2 rounded-lg text-slate-500 dark:text-slate-400">
            <Search size={18} />
          </button>

          <button
            onClick={toggleTheme}
            className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition overflow-hidden"
            aria-label="Changer de thème"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="block"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </motion.span>
            </AnimatePresence>
          </button>

          {user ? (
            <ProfileMenu />
          ) : (
            <Link to="/onboarding" className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-royal-700 dark:hover:text-white transition px-2 py-1.5">
              <LogIn size={14} /> Connexion
            </Link>
          )}

          <button className="md:hidden p-2 rounded-lg" onClick={() => setOpen(o => !o)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-slate-200 dark:border-white/10 px-4 py-3 space-y-1 overflow-hidden"
          >
            <Link
              to="/consultation/saisie"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-bold bg-benin-gold text-royal-900 mb-1"
            >
              <Sparkles size={16} /> Consultation Bourse
            </Link>
            {[...links, ...quickLinks].map(l => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                {l.icon ? <l.icon size={16} /> : null} {l.label}
              </NavLink>
            ))}
            {!user && (
              <Link to="/onboarding" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 dark:text-slate-400 hover:text-royal-700">
                <LogIn size={14} /> Connexion
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </header>
  )
}
