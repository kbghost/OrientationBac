import mongoose from 'mongoose'

const detailSchema = new mongoose.Schema(
  {
    matiere: String,
    note: Number,
    coefficient: Number,
    pondere: Number,
  },
  { _id: false }
)

const filiereResultSchema = new mongoose.Schema(
  {
    filiereId: String,
    filiereNom: String,
    universite: String,
    moyenne: Number,
    statut: String, // bourse | aide | payant | non-eligible
    details: [detailSchema],
  },
  { _id: false }
)

const simulationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bacSerie: { type: String, required: true },
    lv1: { type: String },
    lv2: { type: String },
    notes: { type: Map, of: Number },
    resultats: [filiereResultSchema],
    isPaid: { type: Boolean, default: false },
    paymentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  },
  { timestamps: true }
)

export default mongoose.model('Simulation', simulationSchema)
