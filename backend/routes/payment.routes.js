import { Router } from 'express'
import { initierPaiement, webhookFedapay, webhookKkiapay } from '../controllers/payment.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

const router = Router()

router.post('/initiate', requireAuth, initierPaiement)
// Les webhooks ne passent PAS par requireAuth (appelés par FedaPay/KKiaPay,
// authentifiés via signature/secret plutôt que JWT utilisateur).
router.post('/webhook/fedapay', webhookFedapay)
router.post('/webhook/kkiapay', webhookKkiapay)

export default router
