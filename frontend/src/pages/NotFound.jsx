import React from 'react'
import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
      <Compass size={48} className="text-royal-400 mb-4" />
      <h1 className="font-display font-extrabold text-3xl mb-2">Page introuvable</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-6">Cette page n'existe pas ou a été déplacée.</p>
      <Link to="/dashboard" className="btn-primary">Retour au tableau de bord</Link>
    </div>
  )
}
