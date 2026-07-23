import { Router } from 'express'
import { body } from 'express-validator'
import { matchingPremium } from '../controllers/simulateurPremium.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.js'

const router = Router()

// La Consultation Bourse est la fonctionnalité payante (300 FCFA) — on
// exige une session authentifiée. Le contrôle du paiement effectif se fait
// via /api/payments (voir payment.routes.js) avant d'autoriser l'accès
// applicatif à ce endpoint dans une intégration complète (ex: middleware
// requirePaidAccess à ajouter une fois le paiement réel branché).
router.post(
  '/matching-premium',
  requireAuth,
  [
    body('bacSerie').isString().notEmpty(),
    body('notes').isObject(),
    body('passionSecteur').optional({ nullable: true }).isString(),
  ],
  validate,
  matchingPremium
)

export default router
