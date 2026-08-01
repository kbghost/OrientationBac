import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, Calculator, Target, Building2, Wand2 } from 'lucide-react'

const items = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Accueil' },
  { to: '/simulateur/saisie', icon: Calculator, label: 'Choisir' },
  { to: '/consultation/saisie', icon: Target, label: 'Bourse' },
  { to: '/universites', icon: Building2, label: 'Univ.' },
  { to: '/quiz', icon: Wand2, label: 'Test' },
]

export default function BottomNav() {
  const location = useLocation()
  return (
    <nav 
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 dark:bg-royal-900/95 backdrop-blur border-t border-slate-200 dark:border-white/10 pb-[env(safe-area-inset-bottom)]"
      style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50 }}
    >
      <div className="grid grid-cols-5">
        {items.map(item => {
          const active = location.pathname === item.to || location.pathname.startsWith(item.to.split('/saisie')[0] + '/')
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className="relative flex flex-col items-center justify-center py-2.5 text-[10px] font-semibold gap-1"
            >
              {active && (
                <motion.span
                  layoutId="bottomnav-pill"
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-benin-gold"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon size={20} className={active ? 'text-benin-green dark:text-benin-gold' : 'text-slate-400'} />
              <span className={active ? 'text-benin-green dark:text-benin-gold' : 'text-slate-400'}>{item.label}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
