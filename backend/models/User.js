import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
    phone: { type: String, unique: true, sparse: true, trim: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    prenom: { type: String, trim: true },
    nom: { type: String, trim: true },
    name: { type: String, trim: true },
    authProvider: { type: String, enum: ['phone', 'google'], default: 'phone' },
    bacSerie: { type: String },
    isPremium: { type: Boolean, default: false },
    premiumSimulationsRemaining: { type: Number, default: 0 },
}, { timestamps: true })

export default mongoose.model('User', userSchema)