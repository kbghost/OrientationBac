import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Save, ShieldCheck, Scale, History, Award, Trash2, Smartphone } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useCompare } from '../context/CompareContext.jsx'
import { useSimulation } from '../context/SimulationContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import SeriesSelect from '../components/SeriesSelect.jsx'
import StatCard from '../components/StatCard.jsx'

export default function Profil() {
  const { user, updateProfile, logout } = useAuth()
  const { compareIds } = useCompare()
  const { historique } = useSimulation()
  const { notify } = useToast()
  const [prenom, setPrenom] = useState(user?.prenom || '')
  const [nom, setNom] = useState(user?.nom || '')
  const [bacSerie, setBacSerie] = useState(user?.bacSerie || '')

  const handleSave = (e) => {
    e.preventDefault()
    if (!prenom.trim() || !nom.trim()) return notify('Le prénom et le nom sont obligatoires.', 'error')
    updateProfile({ prenom, nom, bacSerie })
    notify('Profil mis à jour.', 'success')
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 pb-24 md:pb-10">
      <h1 className="font-display font-extrabold text-3xl mb-1 flex items-center gap-2">
        <User size={26} className="text-royal-600" /> Mon profil
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">Gérez vos informations et suivez votre activité sur la plateforme.</p>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <StatCard icon={Award} label="Recherches réalisées" value={historique.length} accent="royal" />
        <StatCard icon={Scale} label="Filières en comparaison" value={compareIds.length} accent="gold" />
        <StatCard icon={ShieldCheck} label="Statut du compte" value={user?.isPremium ? 'Premium' : 'Gratuit'} accent="green" />
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSave}
        className="card p-6 space-y-5"
      >
        <h2 className="font-display font-bold text-lg">Informations personnelles</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label-field">Prénom</label>
            <input className="input-field" value={prenom} onChange={e => setPrenom(e.target.value)} placeholder="Votre prénom" />
          </div>
          <div>
            <label className="label-field">Nom</label>
            <input className="input-field" value={nom} onChange={e => setNom(e.target.value)} placeholder="Votre nom" />
          </div>
        </div>

        <div>
          <label className="label-field flex items-center gap-1"><Smartphone size={13} /> Numéro de téléphone</label>
          <input className="input-field opacity-60" value={user?.phone || ''} disabled />
          <p className="text-[11px] text-slate-400 mt-1">Ce numéro sert à vous reconnecter — il ne peut pas être modifié ici.</p>
        </div>

        <div>
          <label className="label-field">Série du BAC</label>
          <SeriesSelect value={bacSerie} onChange={setBacSerie} />
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" className="btn-primary"><Save size={16} /> Enregistrer</button>
        </div>
      </motion.form>

      <div className="card p-6 mt-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-display font-bold flex items-center gap-2"><History size={16} /> Zone de compte</h3>
          <p className="text-xs text-slate-400 mt-1">Se déconnecter de cet appareil.</p>
        </div>
        <button onClick={logout} className="btn-outline !border-benin-red !text-benin-red hover:!bg-benin-red hover:!text-white">
          <Trash2 size={16} /> Déconnexion
        </button>
      </div>
    </div>
  )
}
