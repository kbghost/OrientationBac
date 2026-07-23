import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { User, Wand2, History, LogOut, ChevronDown, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

function initials(user) {
  const source = user?.name || user?.phone || '??'
  return source
    .split(/\s+/)
    .map(p => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export default function ProfileMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  if (!user) return null

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-slate-200 dark:border-white/10 hover:border-royal-400 dark:hover:border-white/25 transition"
      >
        <span className="w-7 h-7 rounded-full bg-royal-700 text-benin-gold text-[11px] font-bold flex items-center justify-center">
          {initials(user)}
        </span>
        <span className="hidden lg:inline text-xs font-semibold text-slate-600 dark:text-slate-300 max-w-[100px] truncate">
          {user.name || user.phone}
        </span>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-64 card p-2 z-50 origin-top-right"
          >
            <div className="px-3 py-2.5 border-b border-slate-100 dark:border-white/5 mb-1">
              <p className="text-sm font-semibold truncate">{user.name || 'Bachelier(ère)'}</p>
              <p className="text-xs text-slate-400 truncate">{user.phone || user.email}</p>
              <span className={`chip mt-2 border-transparent ${user.isPremium ? 'bg-benin-gold text-royal-900' : 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400'}`}>
                <ShieldCheck size={11} /> {user.isPremium ? 'Compte Premium' : 'Compte Gratuit'}
              </span>
            </div>
            {[
              { to: '/profil', icon: User, label: 'Mon profil' },
              { to: '/quiz', icon: Wand2, label: "Test d'orientation" },
              { to: '/historique', icon: History, label: 'Historique' },
            ].map(item => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <item.icon size={16} /> {item.label}
              </Link>
            ))}
            <button
              onClick={() => { logout(); setOpen(false); navigate('/onboarding') }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-benin-red hover:bg-red-50 dark:hover:bg-red-900/10 mt-1"
            >
              <LogOut size={16} /> Déconnexion
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
