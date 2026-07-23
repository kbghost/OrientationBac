// backend/controllers/simulateurPremium.controller.js
// Contrôleur de la Consultation Bourse v2 : "Cascading Queue Simulation".
// Remplace toute pénalité statique par un calcul dynamique fondé sur la
// mention BAC du candidat, les quotas réels de chaque filière, et la
// compétition estimée par mention. Voir services/cascadingQueueService.js
// pour le détail de l'algorithme et docs/ALGORITHME.md pour la doc complète.

import Filiere from '../models/Filiere.js'
import { calculerMoyenne } from '../services/moyenneCalculator.js'
import { calculerMention, MENTION_LABELS } from '../services/mentionService.js'
import { evaluerFiliere } from '../services/cascadingQueueService.js'
import { SERIES_MATIERES, isSeriesLettres, getMatieresSerie } from '../data/bacCoefficients.js'

const TOP_N = 5
const BONUS_PASSION = 12 // même logique de bonus modéré que le moteur frontend
const COUVERTURE_MIN = 6 // en dessous, on prévient l'utilisateur d'une couverture limitée

/**
 * Résout les matières à utiliser pour une filière + série donnée.
 * Défensif : fonctionne que le document vienne d'une requête Mongoose
 * "hydratée" (matieresParSerie est une Map) ou `.lean()` (objet JS simple),
 * ce qui permet d'utiliser `.lean()` pour la performance sans casser cette
 * logique.
 */
function resoudreSujetPourLettres(sujet, lv1, lv2) {
  const LANGUES = ['Anglais', 'Allemand', 'Espagnol']
  if (LANGUES.includes(sujet)) {
    if (lv1 === sujet) return lv1
    if (lv2 === sujet) return lv2
    return lv1 || 'Anglais'
  }
  return sujet
}

function resoudreMatieres(filiereDoc, serie, lv1 = null, lv2 = null) {
  const overrides = filiereDoc.matieresParSerie
  let matieres = filiereDoc.matieres
  if (overrides) {
    if (typeof overrides.get === 'function') {
      matieres = overrides.get(serie) || filiereDoc.matieres
    } else {
      matieres = overrides[serie] || filiereDoc.matieres
    }
  }
  if (isSeriesLettres(serie)) {
    return matieres.map(m => resoudreSujetPourLettres(m, lv1, lv2))
  }
  return matieres
}

// POST /api/simulateur/matching-premium
// Body: { bacSerie: string, notes: { [matiere]: number }, passionSecteur?: string }
export async function matchingPremium(req, res, next) {
  try {
    const { bacSerie, notes, passionSecteur, lv1, lv2 } = req.body

    if (!bacSerie || typeof notes !== 'object' || notes === null) {
      return res.status(400).json({ message: 'bacSerie et notes sont requis.' })
    }

    if (isSeriesLettres(bacSerie) && (!lv1 || !lv2)) {
      return res.status(400).json({ message: 'Les choix de LV1 et LV2 sont requis pour cette série.' })
    }

    const matieresSerie = isSeriesLettres(bacSerie)
      ? getMatieresSerie(bacSerie, lv1, lv2)
      : SERIES_MATIERES[bacSerie]

    if (!matieresSerie || matieresSerie.length === 0) {
      return res.status(400).json({ message: `Série de BAC inconnue: ${bacSerie}` })
    }

    // 1) Moyenne générale du candidat (toutes les matières de sa série),
    //    recalculée côté serveur — jamais reçue telle quelle du client —
    //    et utilisée pour déterminer sa Mention BAC officielle.
    const { moyenne: moyenneGenerale } = calculerMoyenne(bacSerie, matieresSerie, notes, lv1, lv2)
    const mention = calculerMention(moyenneGenerale)

    // 2) Filières compatibles avec la série, en mode Classement uniquement
    //    (les filières à Concours ne suivent pas ce modèle de file
    //    d'attente). `.lean()` : on n'a besoin que de données brutes ici,
    //    pas des méthodes/virtuals Mongoose — gain de performance notable
    //    sur de gros volumes.
    const filieresCandidates = await Filiere.find({
      bacRecommande: bacSerie,
      modeEntree: 'Classement',
    }).lean()

    // 3) Évaluation de chaque filière via la simulation en cascade.
    const evaluations = []
    for (const f of filieresCandidates) {
      const matieresRetenues = resoudreMatieres(f, bacSerie, lv1, lv2)

      // Sécurité : on ignore silencieusement toute filière dont une matière
      // ne peut pas être validée pour cette série (aucune note fabriquée).
      const toutesNotesDisponibles = matieresRetenues.every(m => matieresSerie.includes(m))
      if (!toutesNotesDisponibles) continue

      const { moyenne: moyenneClassement, details } = calculerMoyenne(bacSerie, matieresRetenues, notes, lv1, lv2)

      const quotas = { bourse: f.quotas.bourse, aideOuFpp: f.quotas.aideOuFpp }
      const concurrence = {
        tresBien: f.concurrenceEstimee.tresBien,
        bien: f.concurrenceEstimee.bien,
        assezBien: f.concurrenceEstimee.assezBien,
        passable: f.concurrenceEstimee.passable,
      }

      const { chanceBourse, chanceAideOuFpp, score, explication } = evaluerFiliere({
        mention,
        quotas,
        concurrence,
        filiereNom: f.filiere,
      })

      const passionMatch = Boolean(passionSecteur) && f.secteur === passionSecteur
      const scoreFinal = score + (passionMatch ? BONUS_PASSION : 0)

      evaluations.push({
        filiere: {
          id: f.slug,
          universite: f.universite,
          etablissement: f.etablissement,
          nom: f.filiere,
          typeEtablissement: f.typeEtablissement,
          secteur: f.secteur,
          debouches: f.debouches,
        },
        quotas,
        moyenneClassement,
        details,
        chanceBourse,
        chanceAideOuFpp,
        passionMatch,
        score: scoreFinal,
        explication,
      })
    }

    // 4) Tri décroissant par score composite, on garde le Top 5.
    evaluations.sort((a, b) => b.score - a.score)
    const top5 = evaluations.slice(0, TOP_N).map(({ score, ...rest }) => rest) // score interne non exposé

    let messagePassion = null
    if (passionSecteur) {
      const meilleurPassion = evaluations.find(e => e.passionMatch)
      const passionDansTop5 = top5.some(e => e.passionMatch)
      if (passionDansTop5) {
        messagePassion = `Bonne nouvelle : une filière du secteur "${passionSecteur}" figure parmi vos meilleures options.`
      } else if (meilleurPassion) {
        messagePassion = `Avec votre mention actuelle, le secteur "${passionSecteur}" offre des chances plus limitées ici. Nous vous proposons donc les filières qui maximisent réellement vos chances de bourse/aide, dans d'autres secteurs.`
      } else {
        messagePassion = `Aucune filière du secteur "${passionSecteur}" compatible avec votre série n'est encore référencée dans notre base.`
      }
    }

    res.json({
      moyenneGenerale,
      mention,
      mentionLabel: MENTION_LABELS[mention],
      totalFilieresAnalysees: filieresCandidates.length,
      couvertureLimitee: evaluations.length < COUVERTURE_MIN,
      messagePassion,
      top5,
    })
  } catch (err) {
    next(err)
  }
}
