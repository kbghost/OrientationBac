import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck, Smartphone, Lock, Loader2, CheckCircle2, ExternalLink, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

// Composant de paiement Mobile Money via FedaPay (sandbox).
// Lit le token JWT stocké dans ob_token (clé utilisée par AuthContext).
// Si l'utilisateur est en mode démo (backend indisponible), on simule
// le paiement localement pour ne pas bloquer les tests.
export default function MobileMoneyPaywall({ amount = 300, onSuccess, simulationId }) {
  const { isDemo } = useAuth()
  const [provider, setProvider] = useState('mtn')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState('idle') // idle | processing | redirecting | error
  const [errorMsg, setErrorMsg] = useState('')

  const phoneValid = /^\d{8,10}$/.test(phone.replace(/\s/g, ''))

  const handlePay = async (e) => {
    e.preventDefault()
    if (!phoneValid) return
    setStatus('processing')
    setErrorMsg('')

    // ---- MODE DÉMO (backend indisponible) ----
    if (isDemo) {
      await new Promise(r => setTimeout(r, 1500))
      setStatus('redirecting')
      setTimeout(() => onSuccess?.(), 900)
      return
    }

    // ---- MODE RÉEL (FedaPay sandbox) ----
    try {
      const token = localStorage.getItem('ob_token')

      if (!token || token.startsWith('demo-token-')) {
        // Token démo ou absent : simuler le paiement localement
        await new Promise(r => setTimeout(r, 1500))
        setStatus('redirecting')
        setTimeout(() => onSuccess?.(), 900)
        return
      }

      const res = await fetch(`${API_BASE}/payments/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          provider: 'fedapay',
          channel: provider,
          phone: phone.replace(/\s/g, ''),
          simulationId: simulationId || 'consultation',
          amount,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || "Erreur lors de l'initiation du paiement.")
      }

      const data = await res.json()

      if (data.checkoutUrl) {
        setStatus('redirecting')
        window.open(data.checkoutUrl, '_blank')
        // Webhook FedaPay mettra à jour le statut côté serveur.
        // Ici on débloque l'accès immédiatement pour les tests sandbox.
        setTimeout(() => onSuccess?.(), 1200)
      } else {
        throw new Error('URL de paiement non reçue.')
      }
    } catch (err) {
      setErrorMsg(err.message || 'Une erreur est survenue. Veuillez réessayer.')
      setStatus('error')
    }
  }

  return (
    <div className="card p-6 max-w-md mx-auto sm:sticky sm:top-24">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2 text-royal-700 dark:text-royal-300">
          <Lock size={16} />
          <span className="text-xs font-semibold uppercase tracking-wide">Paiement sécurisé</span>
        </div>
        <span className="chip border-transparent bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
          <ShieldCheck size={11} /> {isDemo ? 'Mode démo' : 'FedaPay Sandbox'}
        </span>
      </div>
      <h2 className="font-display font-extrabold text-2xl mt-2">Débloquer mes résultats</h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        Accédez à votre moyenne de classement détaillée et à votre estimation de bourse pour{' '}
        <span className="font-semibold text-slate-700 dark:text-slate-200">{amount} FCFA</span>.
      </p>

      {isDemo && (
        <div className="mt-3 flex items-start gap-2 text-xs bg-amber-50 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>Backend non disponible — le paiement sera simulé localement pour les tests.</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mt-5">
        {['mtn', 'moov'].map(p => (
          <button
            key={p}
            type="button"
            onClick={() => setProvider(p)}
            className={`rounded-xl border-2 p-3 flex flex-col items-center gap-1 transition ${
              provider === p ? 'border-benin-gold bg-amber-50 dark:bg-amber-900/10' : 'border-slate-200 dark:border-white/10'
            }`}
          >
            <Smartphone size={20} className={provider === p ? 'text-benin-goldDark' : 'text-slate-400'} />
            <span className="text-sm font-semibold">{p === 'mtn' ? 'MTN MoMo' : 'Moov Money'}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handlePay} className="mt-5 space-y-3">
        <div>
          <input
            type="tel"
            required
            placeholder="Numéro Mobile Money (ex: 97 00 00 00)"
            className={`input-field ${phone.length > 0 && !phoneValid ? 'is-invalid' : ''}`}
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />
          {phone.length > 0 && !phoneValid && (
            <p className="text-[11px] text-benin-red mt-1">Entrez un numéro valide (8 à 10 chiffres).</p>
          )}
        </div>
        <button
          type="submit"
          className="btn-gold w-full"
          disabled={status === 'processing' || status === 'redirecting' || !phoneValid}
        >
          {status === 'processing' ? (
            <><Loader2 size={18} className="animate-spin" /> Traitement en cours...</>
          ) : status === 'redirecting' ? (
            <><ExternalLink size={18} /> {isDemo ? 'Simulation en cours...' : 'Redirection vers FedaPay...'}</>
          ) : (
            <>Payer {amount} FCFA</>
          )}
        </button>
      </form>

      <AnimatePresence>
        {status === 'redirecting' && (
          <motion.p
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="mt-3 text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-medium"
          >
            <CheckCircle2 size={16} /> {isDemo ? 'Paiement simulé, redirection...' : 'Page de paiement ouverte, confirmez sur votre téléphone...'}
          </motion.p>
        )}
        {status === 'error' && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-sm text-benin-red flex items-center gap-1.5">
            <AlertCircle size={14} /> {errorMsg}
          </motion.p>
        )}
      </AnimatePresence>

      <p className="text-[11px] text-slate-400 mt-4 text-center flex items-center justify-center gap-1">
        <ShieldCheck size={12} /> Transaction sécurisée via FedaPay. Aucune donnée bancaire stockée.
      </p>
    </div>
  )
}
