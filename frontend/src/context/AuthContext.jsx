import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
const SESSION_KEY = 'ob_user'

// -----------------------------------------------------------------------
// UTILISATEURS DE DÉMONSTRATION (fallback si le backend n'est pas disponible)
// Ces 3 profils correspondent exactement aux données du script seedUsers.js
// Ils permettent de tester l'authentification même sans connexion MongoDB.
// -----------------------------------------------------------------------
const DEMO_USERS = [
  {
    id: 'demo-001',
    phone: '97000000',
    password: 'passer123',
    prenom: 'Chimène',
    nom: 'Aïna',
    name: 'Chimène Aïna',
    bacSerie: 'G2',
    isPremium: false,
    authProvider: 'phone',
  },
  {
    id: 'demo-002',
    phone: '98000000',
    password: 'passer123',
    prenom: 'Yao',
    nom: 'Koffi',
    name: 'Yao Koffi',
    bacSerie: 'C',
    isPremium: false,
    authProvider: 'phone',
  },
  {
    id: 'demo-003',
    phone: '99000000',
    password: 'passer123',
    prenom: 'Aïchatou',
    nom: 'Sani',
    name: 'Aïchatou Sani',
    bacSerie: 'A2',
    isPremium: false,
    authProvider: 'phone',
  },
]

const DEMO_USERS_KEY = 'ob_demo_users'

function getDemoUsers() {
  try {
    const stored = localStorage.getItem(DEMO_USERS_KEY)
    if (stored) return JSON.parse(stored)
  } catch { /* ignore */ }
  // Initialiser avec les 3 utilisateurs par défaut
  localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(DEMO_USERS))
  return DEMO_USERS
}

function saveDemoUsers(users) {
  localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users))
}

function normalizePhone(phone) {
  return String(phone || '').replace(/\s+/g, '')
}

function toSession(record) {
  if (!record) return null
  const { password, passwordHash, ...rest } = record
  return rest
}

// Simule un login côté client (fallback si backend inaccessible)
async function demoLogin(phone, password) {
  const users = getDemoUsers()
  const user = users.find(u => u.phone === phone)
  if (!user) return { ok: false, error: 'Identifiants invalides.' }
  if (user.password !== password) return { ok: false, error: 'Identifiants invalides.' }
  return { ok: true, user: toSession(user), token: `demo-token-${user.id}` }
}

// Simule un register côté client (fallback)
async function demoRegister({ phone, password, prenom, nom, bacSerie }) {
  const users = getDemoUsers()
  if (users.find(u => u.phone === phone)) {
    return { ok: false, error: 'Ce numéro est déjà utilisé.' }
  }
  const newUser = {
    id: `demo-${Date.now()}`,
    phone,
    password, // En démo on stocke en clair (pas de bcrypt côté client)
    prenom: prenom?.trim() || '',
    nom: nom?.trim() || '',
    name: [prenom, nom].filter(Boolean).join(' ').trim() || phone,
    bacSerie: bacSerie || null,
    isPremium: false,
    authProvider: 'phone',
  }
  users.push(newUser)
  saveDemoUsers(users)
  return { ok: true, user: toSession(newUser), token: `demo-token-${newUser.id}` }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(SESSION_KEY)
      return stored ? JSON.parse(stored) : null
    } catch { return null }
  })
  const [isDemo, setIsDemo] = useState(false) // true si le backend n'est pas disponible

  useEffect(() => {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user))
    else localStorage.removeItem(SESSION_KEY)
  }, [user])

  // Vérifier si le backend est disponible au démarrage
  useEffect(() => {
    axios.get(`${API_BASE_URL}/health`, { timeout: 3000 })
      .then(() => setIsDemo(false))
      .catch(() => {
        console.warn('[Auth] Backend non disponible — mode démo activé (3 comptes de test disponibles)')
        setIsDemo(true)
      })
  }, [])

  // Revalider le token JWT (backend) ou la session démo au chargement
  useEffect(() => {
    const token = localStorage.getItem('ob_token')
    if (!token) return
    if (token.startsWith('demo-token-')) {
      // Mode démo : pas besoin de revalider
      return
    }
    axios.get(`${API_BASE_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` }, timeout: 5000 })
      .then(({ data }) => setUser(toSession(data.user)))
      .catch(() => {
        localStorage.removeItem('ob_token')
        setUser(null)
      })
  }, [])

  const register = useCallback(async ({ prenom, nom, phone, password, bacSerie }) => {
    const phoneClean = normalizePhone(phone)

    // Essayer d'abord le backend
    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/register-phone`, {
        phone: phoneClean, password, prenom, nom, bacSerie,
      }, { timeout: 5000 })
      setUser(toSession(data.user))
      localStorage.setItem('ob_token', data.token)
      setIsDemo(false)
      return { ok: true }
    } catch (error) {
      // Si le backend est indisponible (réseau), basculer en mode démo
      if (!error?.response) {
        console.warn('[Auth] Backend inaccessible, utilisation du mode démo')
        const result = await demoRegister({ phone: phoneClean, password, prenom, nom, bacSerie })
        if (result.ok) {
          setUser(result.user)
          localStorage.setItem('ob_token', result.token)
          setIsDemo(true)
        }
        return result
      }
      const message = error?.response?.data?.message || 'Impossible de créer le compte.'
      return { ok: false, error: message }
    }
  }, [])

  const login = useCallback(async ({ phone, password }) => {
    const phoneClean = normalizePhone(phone)

    // Essayer d'abord le backend
    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/login-phone`, {
        phone: phoneClean, password,
      }, { timeout: 5000 })
      setUser(toSession(data.user))
      localStorage.setItem('ob_token', data.token)
      setIsDemo(false)
      return { ok: true }
    } catch (error) {
      // Si le backend est indisponible (réseau), essayer les comptes démo
      if (!error?.response) {
        console.warn('[Auth] Backend inaccessible, tentative de connexion en mode démo')
        const result = await demoLogin(phoneClean, password)
        if (result.ok) {
          setUser(result.user)
          localStorage.setItem('ob_token', result.token)
          setIsDemo(true)
        }
        return result
      }
      const message = error?.response?.data?.message || 'Impossible de se connecter.'
      return { ok: false, error: message }
    }
  }, [])

  const updateProfile = useCallback((patch) => {
    setUser(u => {
      if (!u) return u
      const merged = { ...u, ...patch }
      if (patch.prenom || patch.nom) {
        merged.name = `${merged.prenom || ''} ${merged.nom || ''}`.trim()
      }
      // En mode démo, mettre à jour aussi le store local
      if (isDemo) {
        const users = getDemoUsers()
        const idx = users.findIndex(du => du.id === u.id)
        if (idx >= 0) {
          users[idx] = { ...users[idx], ...patch }
          saveDemoUsers(users)
        }
      }
      return merged
    })
  }, [isDemo])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem('ob_token')
  }, [])

  return (
    <AuthContext.Provider value={{ user, register, login, updateProfile, logout, isDemo }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
