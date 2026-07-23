// src/utils/algorithmeOrientation.js
// Moteur d'estimation "orientation intelligente" — v3.0 (Le Meilleur Orientateur)
//
// Conforme à la formule officielle du Guide MESRS 2024-2025 (p.8) :
//   M = (m1*x + m2*y + m3*z) / (x + y + z)
//
// Inclusions majeures v3.0 :
//  1. Normalisation canonique universelle des clés-matières (SPCT -> PCT, Français -> Francais, etc.)
//  2. Pondération dynamique des Langues Vivantes (A1 / A2 : LV1 Coeff 3, LV2 Coeff 2)
//  3. Surcharges contextuelles des 3 matières par série (matieresParSerie)
//  4. Moteur probabiliste avancé (Bourse, Aide/FPP, Entièrement Payant) basé sur les quotas réels et l'indice de sélectivité
//  5. Recommandations stratégiques diversifiées p.9 (1 Faculté Classique + 1 École Professionnelle complémentaires)

import { getCoefficientsForSerie, getMatieresSerie, isSeriesLettres, getMatiereLabel } from '../data/bacSeries.js'
import { FILIERES, getMatieresPourSerie } from '../data/filieres.js'

/** Normalisation robuste des noms de matières */
export function normalizeMatiereKey(k) {
  if (!k) return 'Maths'
  const s = String(k).trim()
  if (s === 'SPCT' || s === 'Physique' || s === 'Chimie') return 'PCT'
  if (s === 'Français' || s === 'Français ') return 'Francais'
  if (s === 'Histoire-Géographie' || s === 'Hist-Géo' || s === 'Hist_Geo' || s === 'Histoire' || s === 'Géographie') return 'HistGeo'
  if (s === 'Philosophie') return 'Philo'
  if (s === 'Économie' || s === 'Sciences Économiques') return 'Economie'
  if (s === 'Étude de cas' || s === 'Etude de cas' || s === 'Etude_de_cas') return 'EtudeDeCas'
  return s
}

export function calculerMoyenneClassement(serie, matieresCles, notes, lv1 = null, lv2 = null) {
  const coeffsSerie = getCoefficientsForSerie(serie, lv1, lv2)
  if (!coeffsSerie) throw new Error(`Série inconnue: ${serie}`)

  let numerateur = 0
  let denominateur = 0
  const details = []

  for (const rawCle of matieresCles) {
    const cle = normalizeMatiereKey(rawCle)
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
      notes[rawCle] ??
      (cle === lv1 ? notes['LV1'] : cle === lv2 ? notes['LV2'] : undefined) ??
      0
    )

    numerateur += note * coeff
    denominateur += coeff
    details.push({
      matiere: getMatiereLabel(cle, serie, lv1, lv2),
      cle,
      note,
      coeff,
      pondere: +(note * coeff).toFixed(2)
    })
  }

  const moyenne = denominateur > 0 ? numerateur / denominateur : 0
  return { moyenne: +moyenne.toFixed(2), details, total: denominateur }
}

/** Indice de sélectivité 0 (très ouvert) → 100 (très sélectif) */
export function indiceSelectivite(filiere) {
  const total = filiere.quotaBourse + filiere.quotaAide
  if (total === 0) return 100
  const partBourse = filiere.quotaBourse / total
  const facteurVolume = total < 20 ? 1 : total < 50 ? 0.6 : total < 200 ? 0.4 : 0.2
  const selectivite = (1 - partBourse) * 60 + facteurVolume * 40
  return Math.round(Math.min(100, Math.max(0, selectivite)))
}

function clamp(v, min, max) { return Math.min(max, Math.max(min, v)) }

/** Score de moyenne normalisé sur [0,1] pour une échelle réaliste 8→16 */
function scoreMoyenne(moyenne) {
  return clamp((moyenne - 8) / (16 - 8), 0, 1)
}

/**
 * Estime les probabilités (%) d'obtenir Bourse / Aide-FPP / Payant pour une
 * filière donnée, à partir de la moyenne calculée et de la sélectivité.
 */
export function estimerProbabilites(moyenne, filiere) {
  const sMoy = scoreMoyenne(moyenne)
  const selectivite = indiceSelectivite(filiere) / 100
  const totalPlaces = filiere.quotaBourse + filiere.quotaAide

  const facteurVolume = totalPlaces >= 500 ? 1.25 : totalPlaces >= 200 ? 1.1 : totalPlaces >= 80 ? 1.0 : totalPlaces >= 30 ? 0.85 : 0.70

  const probBourse = clamp(
    sMoy * (1 - selectivite * 0.6) * 100 * facteurVolume - selectivite * 8,
    0, 97
  )

  const ratioAide = totalPlaces > 0 ? filiere.quotaAide / totalPlaces : 0.5
  const probAide = clamp(
    (1 - Math.abs(sMoy - 0.5) * 1.2) * 75 * (1 - selectivite * 0.25) * (0.8 + ratioAide * 0.4),
    0, 92
  )

  const probPayant = clamp(38 + sMoy * 58, 5, 96)

  const meilleur =
    probBourse >= 50 ? 'bourse' :
    probAide >= 42 ? 'aide' :
    probPayant >= 38 ? 'payant' :
    'non-eligible'

  const LABELS = {
    bourse: { label: 'Forte chance de Bourse', couleur: 'green' },
    aide: { label: 'Éligible Aide / Secours FPP', couleur: 'orange' },
    payant: { label: 'Accès probable en Entièrement Payant', couleur: 'orange' },
    'non-eligible': { label: 'Chances très faibles sur cette filière', couleur: 'red' },
  }

  return {
    probBourse: Math.round(probBourse),
    probAide: Math.round(probAide),
    probPayant: Math.round(probPayant),
    statut: meilleur,
    ...LABELS[meilleur],
    selectivite: indiceSelectivite(filiere),
    scoreConfiance: Math.round(
      meilleur === 'bourse' ? probBourse : meilleur === 'aide' ? probAide : probPayant
    ),
  }
}

/**
 * Simule une "affectation" façon vœux hiérarchisés (comme apresmonbac.bj)
 */
export function simulerAffectation(choixAvecProba) {
  const SEUIL_CONFIANCE = 40
  let affectationProbable = null

  for (const choix of choixAvecProba) {
    if (choix.proba.scoreConfiance >= SEUIL_CONFIANCE) {
      affectationProbable = choix
      break
    }
  }
  if (!affectationProbable && choixAvecProba.length > 0) {
    affectationProbable = choixAvecProba[0]
  }

  const trie = [...choixAvecProba].sort((a, b) => b.proba.scoreConfiance - a.proba.scoreConfiance)
  const strategieLabels = ['Sûr', 'Équilibré', 'Ambitieux']
  const strategieParFiliereId = {}
  trie.forEach((c, i) => { strategieParFiliereId[c.filiere.id] = strategieLabels[i] || 'Ambitieux' })

  return { affectationProbable, strategieParFiliereId }
}

export function validerStrategieChoix(filieresChoisies) {
  const aUneClassique = filieresChoisies.some(f => f.typeEtablissement === 'classique')
  return {
    ok: aUneClassique,
    message: aUneClassique ?
      null :
      "Aucun de vos choix n'est une Faculté Classique. Le Guide MESRS recommande fortement d'en inclure au moins une parmi vos 3 choix pour sécuriser votre orientation.",
  }
}

/** Filières dont on peut valider TOUTES les matières pour une série donnée. */
export function filieresEligibles(serie, lv1 = null, lv2 = null) {
  const askable = getMatieresSerie(serie, lv1, lv2).map(normalizeMatiereKey)
  return FILIERES.filter(
    f => f.modeEntree === 'Classement' && f.bacRecommande.includes(serie) &&
    getMatieresPourSerie(f, serie).map(normalizeMatiereKey).every(m =>
      askable.includes(m) ||
      (isSeriesLettres(serie) && (m === lv1 || m === lv2 || m === 'LV1' || m === 'LV2' || m === 'Anglais' || m === 'Allemand' || m === 'Espagnol'))
    )
  )
}

function trouverFacultesComplementaires(filierePrincipale, toutesLesEligibles, scored) {
  const secteur = filierePrincipale.secteur

  let classique = null
  let professionnelle = null

  for (const s of scored) {
    if (s.filiere.id === filierePrincipale.id) continue
    if (s.filiere.secteur !== secteur) continue
    if (s.filiere.typeEtablissement === 'classique' && !classique) {
      classique = s
    }
    if (s.filiere.typeEtablissement === 'professionnelle' && !professionnelle) {
      professionnelle = s
    }
    if (classique && professionnelle) break
  }

  if (!classique || !professionnelle) {
    for (const s of scored) {
      if (s.filiere.id === filierePrincipale.id) continue
      if (classique && s.filiere.typeEtablissement === 'classique') continue
      if (professionnelle && s.filiere.typeEtablissement === 'professionnelle') continue
      if (!classique && s.filiere.typeEtablissement === 'classique') {
        classique = s
      } else if (!professionnelle && s.filiere.typeEtablissement === 'professionnelle') {
        professionnelle = s
      }
      if (classique && professionnelle) break
    }
  }

  const recommandations = []
  if (classique && classique.filiere.id !== filierePrincipale.id) {
    recommandations.push({ ...classique, role: 'classique' })
  }
  if (professionnelle && professionnelle.filiere.id !== filierePrincipale.id) {
    recommandations.push({ ...professionnelle, role: 'professionnelle' })
  }

  if (filierePrincipale.typeEtablissement === 'classique') {
    return recommandations.sort(a => a.role === 'professionnelle' ? -1 : 1).slice(0, 2)
  }
  return recommandations.sort(a => a.role === 'classique' ? -1 : 1).slice(0, 2)
}

/**
 * Matching principal v3.0 (Le Meilleur Orientateur)
 */
export function matcherFilieresPourBourse(serie, notes, passionSecteur = null, lv1 = null, lv2 = null) {
  const eligibles = filieresEligibles(serie, lv1, lv2)

  const scored = eligibles.map(f => {
    const { moyenne, details } = calculerMoyenneClassement(serie, getMatieresPourSerie(f, serie), notes, lv1, lv2)
    const proba = estimerProbabilites(moyenne, f)

    const composite = proba.probBourse * 1.0 + proba.probAide * 0.45 + proba.probPayant * 0.05

    const passionMatch = Boolean(passionSecteur) && f.secteur === passionSecteur
    const bonusPassion = passionMatch ? 16 : 0

    const serieCoherence = f.bacRecommande.includes(serie) ? 8 : 0
    const bonusSecteurSerie = getBonusSecteurSerie(serie, f.secteur)

    const bonusClassique = f.typeEtablissement === 'classique' ? 4 : 0

    const finalScore = composite + bonusPassion + serieCoherence + bonusSecteurSerie + bonusClassique

    return { filiere: f, moyenne, details, proba, composite, passionMatch, finalScore }
  })

  scored.sort((a, b) => b.finalScore - a.finalScore)

  const top6 = []
  const usedKeys = new Set()
  for (const s of scored) {
    const key = `${s.filiere.filiere}::${s.filiere.etablissement}`
    if (usedKeys.has(key)) continue
    usedKeys.add(key)
    top6.push(s)
    if (top6.length === 6) break
  }

  const top6AvecFacultes = top6.map(piste => ({
    ...piste,
    facultesConseillees: trouverFacultesComplementaires(piste.filiere, eligibles, scored),
  }))

  let messagePassion = null
  if (passionSecteur) {
    const meilleurPassion = scored.find(s => s.passionMatch)
    const passionDansTop6 = top6.some(t => t.passionMatch)
    if (passionDansTop6) {
      messagePassion = `Bonne nouvelle : une filière du secteur "${passionSecteur}" figure parmi vos meilleures options.`
    } else if (meilleurPassion) {
      const chance = Math.round(meilleurPassion.proba.probBourse + meilleurPassion.proba.probAide)
      messagePassion = `Avec vos notes actuelles, le secteur "${passionSecteur}" offre des chances plus limitées (environ ${chance}% de bourse/aide cumulées). Nous vous proposons donc les filières qui maximisent réellement vos chances de bourse, dans d'autres secteurs.`
    } else {
      messagePassion = `Aucune filière du secteur "${passionSecteur}" compatible avec votre série n'est encore référencée dans notre base.`
    }
  }

  return {
    top3: top6AvecFacultes.slice(0, 3),
    top6: top6AvecFacultes,
    messagePassion,
    totalEligibles: eligibles.length,
    couvertureLimitee: eligibles.length < 6,
  }
}

function getBonusSecteurSerie(serie, secteur) {
  const mapping = {
    'C': { 'Numérique & Ingénierie': 8, 'Sciences & Enseignement': 6, 'Santé': 5 },
    'D': { 'Santé': 9, 'Agriculture & Agronomie': 8, 'Sciences & Enseignement': 6, 'Environnement & Eau': 5 },
    'A1': { 'Lettres, Langues & Communication': 9, 'Droit & Administration': 7 },
    'A2': { 'Lettres, Langues & Communication': 9, 'Droit & Administration': 7 },
    'B': { 'Économie, Gestion & Finance': 8, 'Droit & Administration': 7, 'Sciences & Enseignement': 4 },
    'G2': { 'Économie, Gestion & Finance': 10, 'Droit & Administration': 6 },
    'G3': { 'Économie, Gestion & Finance': 10, 'Droit & Administration': 5 },
    'G1': { 'Droit & Administration': 9, 'Lettres, Langues & Communication': 6 },
    'E': { 'Numérique & Ingénierie': 8, 'Architecture & BTP': 8 },
    'F1': { 'Numérique & Ingénierie': 7, 'Architecture & BTP': 8 },
    'F2': { 'Numérique & Ingénierie': 9 },
    'F3': { 'Numérique & Ingénierie': 9 },
    'F4': { 'Architecture & BTP': 9 },
    'DEAT': { 'Agriculture & Agronomie': 10, 'Environnement & Eau': 7 },
    'DT': { 'Numérique & Ingénierie': 7, 'Architecture & BTP': 7 },
  }
  return mapping[serie]?.[secteur] ?? 0
}