// backend/services/mentionService.js
// Calcule la Mention BAC officielle à partir de la moyenne générale de
// l'élève (distincte de la "moyenne de classement" par filière, qui ne
// porte que sur 3 matières pondérées). La mention détermine sa place dans
// la file d'attente en cascade (cf. cascadingQueueService.js).

export const MENTIONS = ['tresBien', 'bien', 'assezBien', 'passable']

export const MENTION_LABELS = {
  tresBien: 'Très Bien',
  bien: 'Bien',
  assezBien: 'Assez Bien',
  passable: 'Passable',
}

/**
 * @param {number} moyenneGenerale - moyenne générale du BAC (/20)
 * @returns {'tresBien'|'bien'|'assezBien'|'passable'}
 */
export function calculerMention(moyenneGenerale) {
  const m = Number(moyenneGenerale)
  if (m >= 16) return 'tresBien'
  if (m >= 14) return 'bien'
  if (m >= 12) return 'assezBien'
  return 'passable'
}
