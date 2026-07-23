import mongoose from 'mongoose'

export async function connectDB() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.warn('[DB] MONGODB_URI non défini — le serveur démarre sans connexion base de données.')
    return
  }
  try {
    mongoose.set('strictQuery', true)
    await mongoose.connect(uri)
    console.log('[DB] Connecté à MongoDB Atlas')
  } catch (err) {
    console.error('[DB] Échec de connexion MongoDB:', err.message)
    process.exit(1)
  }
}
