// backend/controllers/universites.controller.js
// Sert le référentiel des filières/universités. Pour l'instant les données
// vivent en mémoire (extraites du Guide MESRS) ; migrez-les vers une
// collection MongoDB `Filiere` si vous souhaitez les administrer dynamiquement
// (CRUD depuis un back-office).
import { FILIERES } from '../data/filieresSeed.js'

export async function listFilieres(req, res) {
  const { universite, serie, secteur, q } = req.query
  let result = FILIERES

  if (universite) result = result.filter(f => f.universite === universite)
  if (serie) result = result.filter(f => f.bacRecommande.includes(serie))
  if (secteur) result = result.filter(f => f.secteur === secteur)
  if (q) {
    const query = String(q).toLowerCase()
    result = result.filter(
      f => f.filiere.toLowerCase().includes(query) || f.etablissement.toLowerCase().includes(query)
    )
  }

  res.json({ count: result.length, filieres: result })
}

export async function getFiliere(req, res) {
  const filiere = FILIERES.find(f => f.id === req.params.id)
  if (!filiere) return res.status(404).json({ message: 'Filière introuvable.' })
  res.json({ filiere })
}
