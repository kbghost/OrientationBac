import { Router } from 'express'
import { body } from 'express-validator'
import { creerSimulation, getSimulation, listSimulations } from '../controllers/simulation.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.js'

const router = Router()
router.use(requireAuth)

router.post(
  '/',
  [body('bacSerie').notEmpty(), body('filieres').isArray({ min: 1, max: 3 })],
  validate,
  creerSimulation
)
router.get('/', listSimulations)
router.get('/:id', getSimulation)

export default router
