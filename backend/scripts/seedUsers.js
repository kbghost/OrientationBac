import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import { connectDB } from '../config/db.js'
import User from '../models/User.js'

dotenv.config()

const users = [
    { phone: '97000000', password: 'passer123', prenom: 'Chimène', nom: 'Aïna', bacSerie: 'G2' },
    { phone: '98000000', password: 'passer123', prenom: 'Yao', nom: 'Koffi', bacSerie: 'C' },
    { phone: '99000000', password: 'passer123', prenom: 'Aïchatou', nom: 'Sani', bacSerie: 'A2' },
]

async function seed() {
    await connectDB()
    for (const item of users) {
        const existing = await User.findOne({ phone: item.phone })
        if (existing) {
            console.log(`[seed] utilisateur ${item.phone} existe déjà`)
            continue
        }
        const passwordHash = await bcrypt.hash(item.password, 10)
        await User.create({
            phone: item.phone,
            passwordHash,
            prenom: item.prenom,
            nom: item.nom,
            name: `${item.prenom} ${item.nom}`,
            bacSerie: item.bacSerie,
            authProvider: 'phone',
            isPremium: false,
        })
        console.log(`[seed] créé ${item.phone}`)
    }
    process.exit(0)
}

seed().catch(err => {
    console.error(err)
    process.exit(1)
})