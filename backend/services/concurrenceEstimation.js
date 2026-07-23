// backend/services/concurrenceEstimation.js
// -----------------------------------------------------------------------
// Le Guide MESRS ne publie pas le nombre réel de candidats par mention et
// par filière — cette donnée n'est pas publique. Ce module fournit donc
// une ESTIMATION transparente et documentée de `concurrenceEstimee`.
//
// MODÈLE À DEUX FACTEURS INDÉPENDANTS (important, cf. correction ci-dessous) :
//
//  1. `intensite` — le VOLUME total de candidats visant la filière. Dépend
//     du secteur (popularité), du type d'établissement, et surtout de la
//     TAILLE du quota total : une filière à 30 places attire un ratio
//     candidats/place bien plus élevé qu'une filière à 1000+ places (les
//     grandes facultés généralistes admettent presque tout le monde qui
//     postule, même si elles restent très demandées en nombre absolu).
//
//  2. `eliteness` — le degré auquel le VIVIER de candidats est skewed vers
//     les mentions hautes. Dépend aussi de la taille du quota (un
//     programme à 30 places attire un public trié sur le volet) et,
//     dans une moindre mesure, du secteur.
//
// !! Erreur corrigée lors du calibrage !! : une première version utilisait
// le ratio quotaBourse/quotaTotal (qui mesure la RARETÉ DE LA BOURSE, pas
// la popularité globale) pour piloter le volume de candidats. Résultat :
// une filière comme Droit (111 bourses / 1200 aides) se voyait attribuer
// ~15 000 candidats estimés — totalement disproportionné. La rareté de la
// bourse est un signal pertinent pour la file d'attente EN CASCADE
// (cascadingQueueService.js, qui l'utilise correctement via quotas.bourse),
// mais PAS pour estimer le volume total de candidatures. Les deux facteurs
// sont maintenant calculés séparément, ci-dessous.
//
// À REMPLACER par des données réelles dès qu'elles sont disponibles
// (statistiques MESRS, historique apresmonbac.bj) — voir docs/ALGORITHME.md.

const SECTEURS_TRES_DEMANDES = new Set([
  'Santé', 'Droit & Administration', 'Numérique & Ingénierie', 'Économie, Gestion & Finance',
])

/** Ratio candidats/place selon la taille du quota total — paliers réalistes
 *  plutôt qu'une fonction continue, pour rester prévisible et facile à
 *  auditer/ajuster. */
function ratioParTaille(quotaTotal) {
  if (quotaTotal <= 30) return 6
  if (quotaTotal <= 100) return 4
  if (quotaTotal <= 400) return 2.5
  return 1.6
}

/** Degré d'élitisme du vivier de candidats (0 → 1) selon la taille du quota. */
function elitenessParTaille(quotaTotal) {
  if (quotaTotal <= 30) return 0.75
  if (quotaTotal <= 100) return 0.5
  if (quotaTotal <= 400) return 0.3
  return 0.12
}

/**
 * Estime la répartition des candidatures par mention pour une filière.
 * @param {{ quotaBourse: number, quotaAide: number, secteur?: string, typeEtablissement: string }} filiere
 */
export function estimerConcurrence(filiere) {
  const { quotaBourse, quotaAide, secteur, typeEtablissement } = filiere
  const quotaTotal = Math.max(1, quotaBourse + quotaAide)

  const demandeSectorielle = SECTEURS_TRES_DEMANDES.has(secteur) ? 1.5 : 1
  const bonusClassique = typeEtablissement === 'classique' ? 1.15 : 1

  // 1) Volume total de candidats — indépendant du ratio bourse/aide.
  const ratio = ratioParTaille(quotaTotal) * demandeSectorielle * bonusClassique
  const totalCandidats = Math.max(quotaTotal + 10, Math.round(quotaTotal * ratio))

  // 2) Skew vers les mentions hautes — indépendant lui aussi du ratio bourse/aide.
  const eliteness = Math.min(1, elitenessParTaille(quotaTotal) * (demandeSectorielle > 1 ? 1.15 : 1))

  const baseShares = { tresBien: 0.02, bien: 0.10, assezBien: 0.28, passable: 0.60 }
  const glissementVersLeHaut = eliteness * 0.20 // jusqu'à 20 points de % déplacés vers le haut

  const shares = {
    tresBien: baseShares.tresBien + glissementVersLeHaut * 0.35,
    bien: baseShares.bien + glissementVersLeHaut * 0.45,
    assezBien: baseShares.assezBien + glissementVersLeHaut * 0.20,
    passable: baseShares.passable - glissementVersLeHaut,
  }
  const sommeShares = Object.values(shares).reduce((a, b) => a + b, 0)

  const concurrence = {}
  for (const mention of Object.keys(shares)) {
    concurrence[mention] = Math.max(0, Math.round((shares[mention] / sommeShares) * totalCandidats))
  }
  return concurrence
}
