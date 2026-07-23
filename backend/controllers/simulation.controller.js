import Simulation from '../models/Simulation.js'
import { calculerMoyenne, estimerProbabilites } from '../services/moyenneCalculator.js'

// POST /api/simulations  { bacSerie, notes, filieres: [{ id, nom, universite, matieres: [], quotaBourse, quotaAide }] }
export async function creerSimulation(req, res, next) {
  try {
    const { bacSerie, notes, filieres, lv1, lv2 } = req.body
    if (!bacSerie || !Array.isArray(filieres) || filieres.length === 0) {
      return res.status(400).json({ message: 'Série et au moins une filière sont requises.' })
    }

    const resultats = filieres.map(f => {
      const { moyenne, details } = calculerMoyenne(bacSerie, f.matieres, notes, lv1, lv2)
      const proba = estimerProbabilites(moyenne, { quotaBourse: f.quotaBourse || 0, quotaAide: f.quotaAide || 0 })
      return {
        filiereId: f.id,
        filiereNom: f.nom,
        universite: f.universite,
        moyenne,
        statut: proba.statut,
        details,
      }
    })

    const simulation = await Simulation.create({
      user: req.userId,
      bacSerie,
      lv1,
      lv2,
      notes,
      resultats,
      isPaid: false,
    })

    res.status(201).json({ simulation })
  } catch (err) {
    next(err)
  }
}

// GET /api/simulations/:id
export async function getSimulation(req, res, next) {
  try {
    const simulation = await Simulation.findOne({ _id: req.params.id, user: req.userId })
    if (!simulation) return res.status(404).json({ message: 'Simulation introuvable.' })
    if (!simulation.isPaid) {
      return res.status(402).json({ message: 'Paiement requis pour consulter ce résultat.', paymentRequired: true })
    }
    res.json({ simulation })
  } catch (err) {
    next(err)
  }
}

// GET /api/simulations (historique de l'utilisateur)
export async function listSimulations(req, res, next) {
  try {
    const simulations = await Simulation.find({ user: req.userId }).sort({ createdAt: -1 })
    res.json({ simulations })
  } catch (err) {
    next(err)
  }
}
