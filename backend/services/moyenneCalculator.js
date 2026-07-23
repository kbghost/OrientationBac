// backend/services/moyenneCalculator.js
// Miroir serveur du moteur v2 (frontend: src/utils/algorithmeOrientation.js).
// Recalcule et revalide TOUJOURS côté serveur avant persistance — ne jamais
// faire confiance à un résultat envoyé tel quel par le client.

import { getCoefficientsForSerie, isSeriesLettres, getMatiereLabel } from '../data/bacCoefficients.js'

export function calculerMoyenne(serie, matieresCles, notes, lv1 = null, lv2 = null) {
  const coeffsSerie = getCoefficientsForSerie(serie, lv1, lv2)
  if (!coeffsSerie || Object.keys(coeffsSerie).length === 0) {
    const err = new Error(`Série de BAC inconnue: ${serie}`)
    err.status = 400
    throw err
  }

  let numerateur = 0
  let denominateur = 0
  const details = []

  for (const cle of matieresCles) {
    let coeff = coeffsSerie[cle]
    if (coeff === undefined) {
      if (isSeriesLettres(serie)) {
        if (cle === lv1 || cle === 'LV1') coeff = 3
        else if (cle === lv2 || cle === 'LV2') coeff = 2
        else coeff = 1
      } else {
        coeff = 1
      }
    }
    const note = Number(
      notes[cle] ?? 
      (cle === lv1 ? notes['LV1'] : cle === lv2 ? notes['LV2'] : undefined) ?? 
      0
    )
    if (note < 0 || note > 20) {
      const err = new Error(`Note invalide pour ${cle}: doit être comprise entre 0 et 20.`)
      err.status = 400
      throw err
    }
    numerateur += note * coeff
    denominateur += coeff
    details.push({
      matiere: getMatiereLabel(cle, serie, lv1, lv2),
      cle,
      note,
      coefficient: coeff,
      pondere: +(note * coeff).toFixed(2),
    })
  }

  const moyenne = denominateur > 0 ? +(numerateur / denominateur).toFixed(2) : 0
  return { moyenne, details }
}

function clamp(v, min, max) { return Math.min(max, Math.max(min, v)) }

/** Indice de sélectivité 0 (très ouvert) → 100 (très sélectif) */
export function indiceSelectivite(quotaBourse, quotaAide) {
  const total = quotaBourse + quotaAide
  if (total === 0) return 100
  const partBourse = quotaBourse / total
  const facteurVolume = total < 20 ? 1 : total < 50 ? 0.6 : 0.25
  return Math.round(clamp((1 - partBourse) * 60 + facteurVolume * 40, 0, 100))
}

/** Estimation probabiliste Bourse / Aide-FPP / Payant (0-100%) */
export function estimerProbabilites(moyenne, { quotaBourse, quotaAide }) {
  const sMoy = clamp((moyenne - 8) / (16 - 8), 0, 1)
  const selectivite = indiceSelectivite(quotaBourse, quotaAide) / 100

  const probBourse = clamp(sMoy * (1 - selectivite * 0.65) * 100 - selectivite * 10, 0, 97)
  const probAide = clamp((1 - Math.abs(sMoy - 0.55) * 1.4) * 70 * (1 - selectivite * 0.3), 0, 90)
  const probPayant = clamp(40 + sMoy * 55, 5, 96)

  const statut =
    probBourse >= 55 ? 'bourse' : probAide >= 45 ? 'aide' : probPayant >= 40 ? 'payant' : 'non-eligible'

  return {
    probBourse: Math.round(probBourse),
    probAide: Math.round(probAide),
    probPayant: Math.round(probPayant),
    statut,
    selectivite: Math.round(selectivite * 100),
  }
}

// Conservé pour compatibilité avec d'anciens appels
export function estimerStatut(moyenne) {
  if (moyenne >= 14) return 'bourse'
  if (moyenne >= 11) return 'aide'
  if (moyenne >= 8) return 'payant'
  return 'non-eligible'
}
