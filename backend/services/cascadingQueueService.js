// backend/services/cascadingQueueService.js
// -----------------------------------------------------------------------
// CASCADING QUEUE SIMULATION
// -----------------------------------------------------------------------
// Modélise la compétition réelle d'apresmonbac.bj : les places de bourse et
// d'aide/FPP d'une filière sont attribuées par mention, dans l'ordre
// strict Très Bien > Bien > Assez Bien > Passable, jusqu'à épuisement des
// quotas. Remplace toute pénalité statique par un calcul dynamique basé
// sur : (1) la mention du candidat, (2) les quotas réels de la filière,
// (3) la compétition estimée par mention pour cette filière précise.
//
// Ce module est volontairement pur (aucun accès DB) pour rester facile à
// tester unitairement : il prend en entrée un objet quotas/concurrence et
// renvoie des libellés de chance + un score numérique pour le classement.

export const CHANCE_BOURSE = {
  GARANTIE: 'Très Élevée (Garantie)',
  MOYENNE_ELEVEE: 'Moyenne à Élevée',
  MOYENNE: 'Moyenne',
  FAIBLE: 'Faible',
  QUASI_NULLE: 'Quasi-nulle',
  NULLE: 'Nulle',
}

export const CHANCE_AIDE = {
  GARANTIE: 'Garantie',
  TRES_ELEVEE: 'Très Élevée',
  MOYENNE_ELEVEE: 'Moyenne à Élevée',
  MOYENNE: 'Moyenne',
  FAIBLE: 'Faible',
  FAIBLE_QUASI_NULLE: 'Faible à Quasi-nulle',
  QUASI_NULLE: 'Quasi-nulle',
}

// Score numérique associé à chaque libellé qualitatif — sert uniquement au
// tri/classement des filières (Top 5), jamais affiché tel quel à l'utilisateur.
const SCORE_BOURSE = {
  [CHANCE_BOURSE.GARANTIE]: 100,
  [CHANCE_BOURSE.MOYENNE_ELEVEE]: 65,
  [CHANCE_BOURSE.MOYENNE]: 50,
  [CHANCE_BOURSE.FAIBLE]: 25,
  [CHANCE_BOURSE.QUASI_NULLE]: 5,
  [CHANCE_BOURSE.NULLE]: 0,
}

const SCORE_AIDE = {
  [CHANCE_AIDE.GARANTIE]: 100,
  [CHANCE_AIDE.TRES_ELEVEE]: 85,
  [CHANCE_AIDE.MOYENNE_ELEVEE]: 65,
  [CHANCE_AIDE.MOYENNE]: 50,
  [CHANCE_AIDE.FAIBLE]: 25,
  [CHANCE_AIDE.FAIBLE_QUASI_NULLE]: 15,
  [CHANCE_AIDE.QUASI_NULLE]: 5,
}

/**
 * A. Chances de BOURSE — quota Q_B = quotas.bourse
 */
export function evaluerChanceBourse(mention, quotas, concurrence) {
  const Q_B = quotas.bourse

  if (mention === 'tresBien') {
    return concurrence.tresBien <= Q_B ? CHANCE_BOURSE.GARANTIE : CHANCE_BOURSE.MOYENNE_ELEVEE
  }

  if (mention === 'bien') {
    if (concurrence.tresBien >= Q_B) return CHANCE_BOURSE.QUASI_NULLE
    return CHANCE_BOURSE.MOYENNE
  }

  if (mention === 'assezBien') {
    const superieurs = concurrence.tresBien + concurrence.bien
    return superieurs >= Q_B ? CHANCE_BOURSE.QUASI_NULLE : CHANCE_BOURSE.FAIBLE
  }

  // 'passable'
  return CHANCE_BOURSE.NULLE
}

/**
 * B. Chances de SECOURS / FPP — quota cumulé Q_T = Q_B + quotas.aideOuFpp
 */
export function evaluerChanceAideOuFpp(mention, quotas, concurrence) {
  const Q_T = quotas.bourse + quotas.aideOuFpp

  if (mention === 'tresBien') {
    return CHANCE_AIDE.GARANTIE
  }

  if (mention === 'bien') {
    return concurrence.tresBien >= Q_T ? CHANCE_AIDE.FAIBLE : CHANCE_AIDE.TRES_ELEVEE
  }

  if (mention === 'assezBien') {
    const superieurs = concurrence.tresBien + concurrence.bien
    return superieurs >= Q_T ? CHANCE_AIDE.FAIBLE_QUASI_NULLE : CHANCE_AIDE.MOYENNE_ELEVEE
  }

  // 'passable'
  const superieurs = concurrence.tresBien + concurrence.bien + concurrence.assezBien
  return superieurs >= Q_T ? CHANCE_AIDE.FAIBLE_QUASI_NULLE : CHANCE_AIDE.MOYENNE
}

/**
 * Score composite utilisé pour trier/classer les filières (Top 5). La
 * bourse compte davantage que l'aide/FPP, mais l'aide reste valorisée car
 * l'objectif reste d'obtenir l'une ou l'autre.
 */
export function scoreComposite(chanceBourse, chanceAideOuFpp) {
  return SCORE_BOURSE[chanceBourse] * 1 + SCORE_AIDE[chanceAideOuFpp] * 0.5
}

const MENTION_LABEL_FR = {
  tresBien: 'Très Bien',
  bien: 'Bien',
  assezBien: 'Assez Bien',
  passable: 'Passable',
}

/**
 * Génère une explication honnête et stratégique en français courant,
 * mentionnant explicitement comment la mention du candidat le positionne
 * dans la compétition estimée.
 */
export function genererExplication({ mention, quotas, concurrence, chanceBourse, chanceAideOuFpp, filiereNom }) {
  const mentionLabel = MENTION_LABEL_FR[mention]
  const totalConcurrents = concurrence.tresBien + concurrence.bien + concurrence.assezBien + concurrence.passable
  const Q_T = quotas.bourse + quotas.aideOuFpp
  const demandeForte = totalConcurrents > Q_T * 3

  const intro = demandeForte
    ? `Filière très demandée (environ ${totalConcurrents} candidatures estimées pour ${Q_T} places au total). `
    : `Filière avec une compétition modérée (environ ${totalConcurrents} candidatures estimées pour ${Q_T} places au total). `

  let corps = ''

  if (chanceBourse === CHANCE_BOURSE.GARANTIE) {
    corps = `Avec une mention ${mentionLabel}, vous faites partie du tout premier groupe appelé : vos ${quotas.bourse} places de bourse ne suffiraient à saturer même avec tous les candidats de votre mention (${concurrence.tresBien} estimés) — votre bourse est quasiment garantie.`
  } else if (chanceBourse === CHANCE_BOURSE.MOYENNE_ELEVEE) {
    corps = `Votre mention ${mentionLabel} vous place en tête de file, mais ${concurrence.tresBien} candidats visent aussi les ${quotas.bourse} places de bourse : vous êtes en concurrence directe avec d'autres mentions Très Bien, ce qui laisse de bonnes chances sans être garanties.`
  } else if (chanceBourse === CHANCE_BOURSE.MOYENNE) {
    corps = `Les ${quotas.bourse} places de bourse ne sont pas totalement saturées par les mentions Très Bien (${concurrence.tresBien} estimées) : avec votre mention ${mentionLabel}, une bourse reste possible mais dépendra du nombre d'autres candidats "Bien" devant vous.`
  } else if (chanceBourse === CHANCE_BOURSE.FAIBLE) {
    corps = `Les mentions Très Bien et Bien (${concurrence.tresBien + concurrence.bien} candidats estimés) n'épuisent pas encore les ${quotas.bourse} places de bourse, ce qui laisse une petite ouverture pour votre mention ${mentionLabel}, sans certitude.`
  } else if (chanceBourse === CHANCE_BOURSE.QUASI_NULLE) {
    corps = `Les mentions supérieures à la vôtre (${mentionLabel}) suffisent déjà à occuper les ${quotas.bourse} places de bourse disponibles : décrocher une bourse ici est très improbable.`
  } else {
    corps = `Avec une mention ${mentionLabel}, la bourse n'est structurellement pas accessible sur cette filière — les places sont réservées aux mentions supérieures avant même d'arriver à votre groupe.`
  }

  let suite = ''
  if (chanceAideOuFpp === CHANCE_AIDE.GARANTIE) {
    suite = ` En revanche, si la bourse vous échappe, une place en aide/FPP est automatiquement acquise grâce à votre mention.`
  } else if (chanceAideOuFpp === CHANCE_AIDE.TRES_ELEVEE) {
    suite = ` Pour l'aide/FPP, en revanche, vos chances restent très élevées : les ${Q_T} places cumulées ne sont pas saturées par les seules mentions Très Bien.`
  } else if (chanceAideOuFpp === CHANCE_AIDE.MOYENNE_ELEVEE) {
    suite = ` Pour l'aide/FPP, vos chances sont plutôt bonnes : les mentions supérieures ne comblent pas encore les ${Q_T} places cumulées.`
  } else if (chanceAideOuFpp === CHANCE_AIDE.MOYENNE) {
    suite = ` Pour l'aide/FPP, vos chances restent correctes : une partie des ${Q_T} places cumulées devrait rester accessible.`
  } else if (chanceAideOuFpp === CHANCE_AIDE.FAIBLE) {
    suite = ` Même les places d'aide/FPP seront disputées : les mentions Très Bien à elles seules approchent les ${Q_T} places cumulées.`
  } else if (chanceAideOuFpp === CHANCE_AIDE.FAIBLE_QUASI_NULLE) {
    suite = ` Les places d'aide/FPP risquent elles aussi d'être saturées par les mentions supérieures à la vôtre.`
  } else {
    suite = ` Les places d'aide/FPP sont également très disputées pour cette filière.`
  }

  return `${intro}${corps}${suite}`
}

/**
 * Évalue une filière complète pour un candidat donné (mention).
 */
export function evaluerFiliere({ mention, quotas, concurrence, filiereNom }) {
  const chanceBourse = evaluerChanceBourse(mention, quotas, concurrence)
  const chanceAideOuFpp = evaluerChanceAideOuFpp(mention, quotas, concurrence)
  const score = scoreComposite(chanceBourse, chanceAideOuFpp)
  const explication = genererExplication({ mention, quotas, concurrence, chanceBourse, chanceAideOuFpp, filiereNom })
  return { chanceBourse, chanceAideOuFpp, score, explication }
}
