import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { createLoginLimiter, createRegisterLimiter } from '../middleware/rateLimiters.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/authValidators.js';

export function createAuthRoutes() {
  const router = Router();
  router.post('/register', createRegisterLimiter(), validate(registerSchema), auth.register);
  router.post('/login', createLoginLimiter(), validate(loginSchema), auth.login);
  router.post('/logout', auth.logout);
  router.get('/me', requireAuth, auth.me);
  return router;
}
