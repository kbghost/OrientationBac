import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Smartphone, ShieldCheck, Lock, User as UserIcon } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { IllustrationChoix } from '../assets/illustrations.jsx'
import Logo from '../components/Logo.jsx'
import SeriesSelect from '../components/SeriesSelect.jsx'

export default function Onboarding() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [prenom, setPrenom] = useState('')
  const [nom, setNom] = useState('')
  const [bacSerie, setBacSerie] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login, register } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const resetErrors = () => setError('')

  const handleLogin = async (e) => {
    e.preventDefault()
    resetErrors()
    if (phone.length < 8 || password.length === 0) {
      return setError('Entrez votre numéro et votre mot de passe.')
    }
    setLoading(true)
    try {
      const result = await login({ phone, password })
      setLoading(false)
      if (!result.ok) return setError(result.error)
      notify('Connexion réussie. Bon retour !', 'success')
      navigate('/dashboard')
    } catch {
      setLoading(false)
      setError('Erreur lors de la connexion.')
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    resetErrors()
    if (!prenom.trim() || !nom.trim()) return setError('Indiquez votre prénom et votre nom.')
    if (phone.length < 8) return setError('Entrez un numéro de téléphone valide.')
    if (password.length < 4) return setError('Le mot de passe doit contenir au moins 4 caractères.')
    if (password !== confirmPassword) return setError('Les deux mots de passe ne correspondent pas.')

    setLoading(true)
    try {
      const result = await register({ prenom, nom, phone, password, bacSerie })
      setLoading(false)
      if (!result.ok) return setError(result.error)
      notify(`Bienvenue ${prenom} ! Votre compte est prêt.`, 'success')
      navigate('/dashboard')
    } catch {
      setLoading(false)
      setError('Erreur lors de la création du compte.')
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-royal-900 via-royal-800 to-royal-600 text-white relative overflow-hidden flex items-center">
      <div className="absolute inset-0 bg-grid-pattern [background-size:22px_22px] opacity-30" />
      <div className="absolute top-[-100px] right-[10%] w-[320px] h-[320px] rounded-full bg-benin-gold/20 blur-[100px]" />
      <div className="relative max-w-5xl mx-auto px-6 py-14 grid lg:grid-cols-2 gap-10 items-center w-full">
        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="hidden lg:block"
        >
          <IllustrationChoix className="w-full max-w-sm mx-auto animate-float" />
          <p className="text-center text-slate-300 text-sm mt-4 max-w-xs mx-auto">
            "Le bon choix aujourd'hui construit la carrière de demain."
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="card !bg-white dark:!bg-royal-800 text-slate-900 dark:text-white p-7 sm:p-8 mx-auto w-full max-w-md"
        >
          <div className="flex items-center gap-2 mb-4 text-royal-700 dark:text-royal-300">
            <Logo size={30} />
            <span className="font-display font-extrabold">OrientationBac</span>
          </div>

          {/* Onglets */}
          <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-white/5 rounded-xl p-1 mb-6">
            {[
              { key: 'login', label: 'Se connecter' },
              { key: 'register', label: 'Créer un compte' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => { setMode(t.key); resetErrors() }}
                className={`relative rounded-lg py-2 text-sm font-semibold transition ${
                  mode === t.key ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {mode === t.key && (
                  <motion.span layoutId="auth-tab" className="absolute inset-0 bg-royal-700 rounded-lg" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
                )}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              <motion.form key="login" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="label-field flex items-center gap-1"><Smartphone size={14} /> Numéro de téléphone</label>
                  <input type="tel" required placeholder="97 00 00 00" className="input-field" value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
                <div>
                  <label className="label-field flex items-center gap-1"><Lock size={14} /> Mot de passe</label>
                  <input type="password" required placeholder="••••••••" className="input-field" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                {error && <p className="text-xs text-benin-red bg-red-50 dark:bg-red-900/10 rounded-lg p-2.5">{error}</p>}
                <motion.button whileTap={{ scale: 0.97 }} type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? 'Connexion...' : <>Se connecter <ArrowRight size={18} /></>}
                </motion.button>
                <p className="text-xs text-slate-400 text-center">
                  Pas encore de compte ?{' '}
                  <button type="button" onClick={() => { setMode('register'); resetErrors() }} className="text-royal-700 dark:text-benin-gold font-semibold hover:underline">Inscrivez-vous</button>
                </p>
              </motion.form>
            ) : (
              <motion.form key="register" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} onSubmit={handleRegister} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-field flex items-center gap-1"><UserIcon size={14} /> Prénom</label>
                    <input required placeholder="Chimène" className="input-field" value={prenom} onChange={e => setPrenom(e.target.value)} />
                  </div>
                  <div>
                    <label className="label-field">Nom</label>
                    <input required placeholder="Aïna" className="input-field" value={nom} onChange={e => setNom(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="label-field flex items-center gap-1"><Smartphone size={14} /> Numéro de téléphone</label>
                  <input type="tel" required placeholder="97 00 00 00" className="input-field" value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-field flex items-center gap-1"><Lock size={14} /> Mot de passe</label>
                    <input type="password" required placeholder="••••••••" className="input-field" value={password} onChange={e => setPassword(e.target.value)} />
                  </div>
                  <div>
                    <label className="label-field">Confirmer</label>
                    <input type="password" required placeholder="••••••••" className="input-field" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="label-field">Votre série du BAC (si vous la connaissez déjà)</label>
                  <SeriesSelect value={bacSerie} onChange={setBacSerie} />
                </div>
                {error && <p className="text-xs text-benin-red bg-red-50 dark:bg-red-900/10 rounded-lg p-2.5">{error}</p>}
                <motion.button whileTap={{ scale: 0.97 }} type="submit" disabled={loading} className="btn-gold w-full">
                  {loading ? 'Création...' : <>Créer mon compte <ArrowRight size={18} /></>}
                </motion.button>
                <p className="text-xs text-slate-400 text-center">
                  Déjà inscrit(e) ?{' '}
                  <button type="button" onClick={() => { setMode('login'); resetErrors() }} className="text-royal-700 dark:text-benin-gold font-semibold hover:underline">Connectez-vous</button>
                </p>
              </motion.form>
            )}
          </AnimatePresence>

          <p className="text-[11px] text-slate-400 mt-5 text-center flex items-center justify-center gap-1">
            <ShieldCheck size={12} /> Vos informations restent sur cet appareil et ne sont jamais revendues.
          </p>
        </motion.div>
      </div>
    </div>
  )
}
