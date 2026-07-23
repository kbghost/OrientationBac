// backend/scripts/seedFilieres.js
// Peuple la collection MongoDB `Filiere` à partir du référentiel statique
// (data/filieresSeed.js, extrait du Guide MESRS) enrichi d'une estimation
// de concurrence par mention (services/concurrenceEstimation.js).
//
// Usage :
//   node scripts/seedFilieres.js
//
// Idempotent : upsert par `slug`, peut être relancé sans dupliquer.

import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import Filiere from '../models/Filiere.js'
import { FILIERES } from '../data/filieresSeed.js'
import { estimerConcurrence } from '../services/concurrenceEstimation.js'

dotenv.config()

// Le référentiel statique utilise 'professionnelle' ; le schéma MongoDB
// enrichi (spécifié pour la simulation en cascade) utilise 'professionnel'.
function normaliserType(typeEtablissement) {
  return typeEtablissement === 'classique' ? 'classique' : 'professionnel'
}

async function seed() {
  await connectDB()
  if (mongoose.connection.readyState !== 1) {
    console.error('[Seed] Pas de connexion MongoDB active (MONGODB_URI manquant ?). Abandon.')
    process.exit(1)
  }

  let created = 0
  let updated = 0

  for (const f of FILIERES) {
    const concurrenceEstimee = estimerConcurrence({
      quotaBourse: f.quotaBourse,
      quotaAide: f.quotaAide,
      secteur: f.secteur,
      typeEtablissement: f.typeEtablissement,
    })

    const doc = {
      slug: f.id,
      universite: f.universite,
      etablissement: f.etablissement,
      filiere: f.filiere,
      typeEtablissement: normaliserType(f.typeEtablissement),
      modeEntree: f.modeEntree,
      bacRecommande: f.bacRecommande,
      matieres: f.matieres,
      matieresParSerie: f.matieresParSerie || undefined,
      secteur: f.secteur,
      debouches: f.debouches || [],
      quotas: { bourse: f.quotaBourse, aideOuFpp: f.quotaAide },
      concurrenceEstimee,
    }

    const result = await Filiere.findOneAndUpdate(
      { slug: f.id },
      { $set: doc },
      { upsert: true, new: true, rawResult: true }
    )
    if (result.lastErrorObject?.updatedExisting) updated++
    else created++
  }

  console.log(`[Seed] Terminé — ${created} filière(s) créée(s), ${updated} mise(s) à jour.`)
  await mongoose.disconnect()
  process.exit(0)
}

seed().catch(err => {
  console.error('[Seed] Erreur:', err)
  process.exit(1)
})
