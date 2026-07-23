import { Router } from 'express'
import { body } from 'express-validator'
import { registerWithPhone, loginWithPhone, loginWithGoogle, getMe } from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.js'

const router = Router()

router.post(
  '/register-phone',
  [body('phone').isLength({ min: 8 }), body('password').isLength({ min: 6 })],
  validate,
  registerWithPhone
)
router.post('/login-phone', [body('phone').notEmpty(), body('password').notEmpty()], validate, loginWithPhone)
router.post('/google', [body('email').isEmail()], validate, loginWithGoogle)
router.get('/me', requireAuth, getMe)

export default router
