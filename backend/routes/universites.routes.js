import { Router } from 'express'
import { listFilieres, getFiliere } from '../controllers/universites.controller.js'

const router = Router()

router.get('/filieres', listFilieres)
router.get('/filieres/:id', getFiliere)

export default router
