import mongoose from 'mongoose'

// -----------------------------------------------------------------------
// Filiere — représentation persistée (MongoDB) d'une filière, enrichie des
// données nécessaires à la simulation de file d'attente en cascade
// ("Cascading Queue Simulation"). Les champs `quotas` et `concurrenceEstimee`
// remplacent les anciennes pénalités statiques par un modèle dynamique basé
// sur la mention BAC et la compétition réelle estimée pour la filière.
// -----------------------------------------------------------------------

const quotasSchema = new mongoose.Schema(
  {
    bourse: { type: Number, required: true, min: 0 },
    aideOuFpp: { type: Number, required: true, min: 0 },
  },
  { _id: false }
)

const concurrenceEstimeeSchema = new mongoose.Schema(
  {
    tresBien: { type: Number, required: true, min: 0, default: 0 },
    bien: { type: Number, required: true, min: 0, default: 0 },
    assezBien: { type: Number, required: true, min: 0, default: 0 },
    passable: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
)

const filiereSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true }, // ex: 'uac-ifri-genie-logiciel'
    universite: { type: String, required: true },
    etablissement: { type: String, required: true },
    filiere: { type: String, required: true },
    typeEtablissement: { type: String, enum: ['classique', 'professionnel'], required: true },
    modeEntree: { type: String, enum: ['Classement', 'Concours'], required: true },
    bacRecommande: { type: [String], required: true },
    matieres: { type: [String], required: true },
    matieresParSerie: { type: Map, of: [String] }, // exceptions par série, cf. Guide MESRS
    secteur: { type: String },
    debouches: { type: [String], default: [] },

    quotas: { type: quotasSchema, required: true },
    concurrenceEstimee: { type: concurrenceEstimeeSchema, required: true },
  },
  { timestamps: true }
)

filiereSchema.index({ bacRecommande: 1, modeEntree: 1 })
filiereSchema.index({ secteur: 1 })

// Nombre total de places disponibles (bourse + aide/FPP) — utile pour le
// calcul du quota cumulé Q_T de l'algorithme de file d'attente.
filiereSchema.virtual('quotaTotal').get(function () {
  return this.quotas.bourse + this.quotas.aideOuFpp
})

filiereSchema.set('toJSON', { virtuals: true })
filiereSchema.set('toObject', { virtuals: true })

export default mongoose.model('Filiere', filiereSchema)
