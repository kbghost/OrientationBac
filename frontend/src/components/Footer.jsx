import React from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, ShieldAlert } from 'lucide-react'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-royal-900">
      <div className="max-w-7xl mx-auto px-6 py-10 grid gap-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-display font-extrabold text-lg text-royal-900 dark:text-white mb-3">
            <Logo size={30} /> OrientationBac
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            Outil indépendant de simulation d'orientation universitaire, basé sur le Guide
            d'Orientation MESRS 2026-2027.
          </p>
        </div>
        <div>
          <h4 className="font-display font-bold mb-3 text-sm uppercase tracking-wide text-slate-500 dark:text-slate-400">Liens utiles</h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>
              <a href="https://apresmonbac.bj" target="_blank" rel="noreferrer" className="hover:text-benin-goldDark dark:hover:text-benin-gold inline-flex items-center gap-1">
                Plateforme officielle apresmonbac.bj <ExternalLink size={12} />
              </a>
            </li>
            <li><Link to="/universites" className="hover:text-benin-goldDark dark:hover:text-benin-gold">Universités publiques</Link></li>
            <li><Link to="/debouches-pro" className="hover:text-benin-goldDark dark:hover:text-benin-gold">Débouchés professionnels</Link></li>
            <li><Link to="/comparateur" className="hover:text-benin-goldDark dark:hover:text-benin-gold">Comparateur de filières</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold mb-3 text-sm uppercase tracking-wide text-slate-500 dark:text-slate-400">Avertissement</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex gap-2">
            <ShieldAlert size={28} className="text-benin-gold shrink-0" />
            Ce site n'est pas affilié au Ministère de l'Enseignement Supérieur. Vos choix
            définitifs doivent être saisis sur apresmonbac.bj.
          </p>
        </div>
        <div>
          <h4 className="font-display font-bold mb-3 text-sm uppercase tracking-wide text-slate-500 dark:text-slate-400">Contact</h4>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Pour contacter le dévellopeur : <br />
            📞 <a href="tel:+2290148767294" className="hover:text-benin-gold">+229 01 48 76 72 94</a><br />
            ✉️ <a href="mailto:kabiroukoulika@gmail.com" className="hover:text-benin-gold">kabiroukoulika@gmail.com</a>
          </p>
        </div>
      </div>
      <div className="text-center text-xs text-slate-400 py-4 border-t border-slate-100 dark:border-white/5">
        © {new Date().getFullYear()} OrientationBac — Conçu pour les nouveaux bacheliers du Bénin. <br className="md:hidden" />
        Fait par <strong>KABIROU KOULIKA</strong>
      </div>
    </footer>
  )
}
