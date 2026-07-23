import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'

function signToken(userId) {
    return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    })
}

// POST /api/auth/register-phone  { phone, password, prenom, nom, bacSerie }
export async function registerWithPhone(req, res, next) {
    try {
        const { phone, password, prenom, nom, bacSerie } = req.body
        if (!phone || !password) {
            return res.status(400).json({ message: 'Numéro et mot de passe requis.' })
        }
        const exists = await User.findOne({ phone })
        if (exists) return res.status(409).json({ message: 'Ce numéro est déjà utilisé.' })

        const passwordHash = await bcrypt.hash(password, 10)
        const fullName = [prenom, nom].filter(Boolean).join(' ').trim()
        const user = await User.create({
            phone,
            passwordHash,
            prenom: prenom?.trim(),
            nom: nom?.trim(),
            name: fullName || phone,
            bacSerie: bacSerie || null,
            authProvider: 'phone',
        })
        const token = signToken(user._id)
        res.status(201).json({
            token,
            user: {
                id: user._id,
                phone: user.phone,
                prenom: user.prenom,
                nom: user.nom,
                name: user.name,
                bacSerie: user.bacSerie,
                isPremium: user.isPremium,
            },
        })
    } catch (err) {
        next(err)
    }
}

// POST /api/auth/login-phone  { phone, password }
export async function loginWithPhone(req, res, next) {
    try {
        const { phone, password } = req.body
        const user = await User.findOne({ phone }).select('+passwordHash')
        if (!user) return res.status(401).json({ message: 'Identifiants invalides.' })

        const valid = await bcrypt.compare(password, user.passwordHash)
        if (!valid) return res.status(401).json({ message: 'Identifiants invalides.' })

        const token = signToken(user._id)
        res.json({
            token,
            user: {
                id: user._id,
                phone: user.phone,
                prenom: user.prenom,
                nom: user.nom,
                name: user.name,
                bacSerie: user.bacSerie,
                isPremium: user.isPremium,
            },
        })
    } catch (err) {
        next(err)
    }
}

// POST /api/auth/google  { idToken }
// NOTE: en production, vérifier idToken avec `google-auth-library`
// (OAuth2Client.verifyIdToken) avant de créer/connecter l'utilisateur.
export async function loginWithGoogle(req, res, next) {
    try {
        const { email, name } = req.body
        if (!email) return res.status(400).json({ message: 'Token Google invalide.' })

        let user = await User.findOne({ email })
        if (!user) user = await User.create({ email, name, authProvider: 'google' })

        const token = signToken(user._id)
        res.json({ token, user: { id: user._id, email: user.email, name: user.name } })
    } catch (err) {
        next(err)
    }
}

// GET /api/auth/me
export async function getMe(req, res, next) {
    try {
        const user = await User.findById(req.userId)
        if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' })
        res.json({
            user: {
                id: user._id,
                phone: user.phone,
                prenom: user.prenom,
                nom: user.nom,
                name: user.name,
                bacSerie: user.bacSerie,
                isPremium: user.isPremium,
                createdAt: user.createdAt,
            },
        })
    } catch (err) {
        next(err)
    }
}