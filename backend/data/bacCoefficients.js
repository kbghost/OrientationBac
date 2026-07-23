// src/data/bacSeries.js
// Référentiel des séries du BAC béninois + coefficients standards utilisés
// dans la formule officielle de classement (Guide MESRS 2024-2025) :
//   M = (m1*x + m2*y + m3*z) / (x + y + z)
//
// Le Guide fournit 2 exemples numériques explicites (Médecine Bac D et Bac C),
// repris ici à l'identique (SVT/Maths/PCT). Les autres coefficients listés
// sont les coefficients standards habituellement appliqués aux matières
// "fondamentales" des séries du BAC béninois — à ajuster si un arrêté plus
// précis est publié.

export const SERIES = [
  { code: 'A1', label: 'A1 — Lettres-Langues' },
  { code: 'A2', label: 'A2 — Lettres-Langues' },
  { code: 'B', label: 'B — Sciences Économiques et Sociales' },
  { code: 'C', label: 'C — Mathématiques et Sciences Physiques' },
  { code: 'D', label: 'D — Mathématiques et Sciences de la Vie' },
  { code: 'E', label: 'E — Sciences et Techniques Industrielles' },
  { code: 'F1', label: 'F1 — Génie Mécanique' },
  { code: 'F2', label: 'F2 — Génie Électrotechnique' },
  { code: 'F3', label: 'F3 — Génie Électrotechnique / Électronique' },
  { code: 'F4', label: 'F4 — Génie Civil' },
  { code: 'G1', label: 'G1 — Techniques Administratives' },
  { code: 'G2', label: 'G2 — Techniques Comptables' },
  { code: 'G3', label: 'G3 — Techniques Commerciales' },
  { code: 'DT', label: 'DT — Diplôme Technique' },
  { code: 'DEAT', label: 'DEAT — Études Agricoles Tropicales' },
]

// Libellés d'affichage pour chaque clé-matière canonique
export const MATIERE_LABELS = {
  Maths: 'Mathématiques',
  PCT: 'Physique-Chimie-Technologie (PCT/SPCT)',
  SVT: 'Sciences de la Vie et de la Terre',
  Francais: 'Français',
  Anglais: 'Anglais (LV1)',
  HistGeo: 'Histoire-Géographie',
  Philo: 'Philosophie',
  Economie: 'Économie',
  EtudeDeCas: 'Étude de cas',
  Construction: 'Construction Mécanique / RDM',
  Electrotechnique: 'Électrotechnique / EST',
  Bureautique: 'Bureautique / Secrétariat',
  MatiereTechnique: 'Matière technique de spécialité',
  AgricultureSpeciale: 'Agriculture spéciale / Zootechnie',
}

// Coefficients standards par matière canonique, par série
export const COEFFICIENTS = {
  A1: { Francais: 4, Philo: 3, HistGeo: 3, Maths: 2, SVT: 1 },
  A2: { Francais: 4, Philo: 3, HistGeo: 3, Maths: 2, SVT: 1 },
  B: { Economie: 4, Maths: 3, HistGeo: 3, Francais: 3, Anglais: 2, Philo: 2, SVT: 1 },
  C: { Maths: 6, PCT: 5, SVT: 2, Francais: 2, Anglais: 2, HistGeo: 1, Philo: 1 },
  D: { SVT: 5, Maths: 4, PCT: 4, Francais: 2, Anglais: 2, HistGeo: 1, Philo: 1 },
  E: { Maths: 5, PCT: 4, Construction: 5, Francais: 2, Anglais: 2 },
  F1: { Maths: 4, PCT: 4, Construction: 5, Francais: 2, Anglais: 1 },
  F2: { Maths: 4, PCT: 4, Electrotechnique: 5, Francais: 2, Anglais: 1 },
  F3: { Maths: 4, PCT: 4, Electrotechnique: 5, Francais: 2, Anglais: 1 },
  F4: { Maths: 4, PCT: 4, Construction: 5, Francais: 2, Anglais: 1 },
  G1: { Francais: 3, HistGeo: 3, Bureautique: 4, Anglais: 2, EtudeDeCas: 4, Economie: 2 },
  G2: { EtudeDeCas: 5, Maths: 3, Economie: 3, Francais: 2, Anglais: 1 },
  G3: { EtudeDeCas: 5, Maths: 3, Economie: 3, Francais: 2, Anglais: 1 },
  DT: { MatiereTechnique: 5, Maths: 3, PCT: 3, Francais: 2, Anglais: 1 },
  DEAT: { AgricultureSpeciale: 5, SVT: 3, Maths: 3, PCT: 3 },
}

export const SERIES_MATIERES = Object.fromEntries(
  Object.entries(COEFFICIENTS).map(([serie, m]) => [serie, Object.keys(m)])
)

export const LANGUES_VIVANTES = ['Anglais', 'Allemand', 'Espagnol']

export function isSeriesLettres(serie) {
  return serie === 'A1' || serie === 'A2'
}

export function getCoefficientsForSerie(serie, lv1 = null, lv2 = null) {
  if (isSeriesLettres(serie)) {
    const base = { Francais: 4, Philo: 3, HistGeo: 3, Maths: 2, SVT: 1 }
    if (lv1) base[lv1] = 3 // LV1 choisie (Coeff 3)
    if (lv2) base[lv2] = 2 // LV2 choisie (Coeff 2)
    if (!lv1 && !lv2) base['Anglais'] = 3 // Fallback si non encore défini
    return base
  }
  return COEFFICIENTS[serie] || {}
}

export function getMatieresSerie(serie, lv1 = null, lv2 = null) {
  if (isSeriesLettres(serie)) {
    const list = ['Francais', 'Philo', 'HistGeo']
    if (lv1) list.push(lv1)
    if (lv2 && lv2 !== lv1) list.push(lv2)
    list.push('Maths', 'SVT')
    return list
  }
  return Object.keys(COEFFICIENTS[serie] || {})
}

export function getMatiereLabel(key, serie = null, lv1 = null, lv2 = null) {
  const baseLabel = MATIERE_LABELS[key] || key
  if (isSeriesLettres(serie)) {
    if (key === lv1) return `${baseLabel} (LV1 - Coeff 3)`
    if (key === lv2) return `${baseLabel} (LV2 - Coeff 2)`
  }
  return baseLabel
}
