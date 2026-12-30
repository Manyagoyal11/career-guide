import { Router } from 'express';
import * as analytics from '../controllers/analyticsController.js';
import * as career from '../controllers/careerController.js';
import * as chat from '../controllers/chatController.js';
import * as profile from '../controllers/profileController.js';
import * as roadmap from '../controllers/roadmapController.js';
import { createAiLimiter } from '../middleware/rateLimiters.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { uploadPdf } from '../middleware/uploadPdf.js';
import { validate } from '../middleware/validate.js';
import { chatSchema, profileSchema, stepSchema, targetSchema } from '../validators/profileValidators.js';
import { createAuthRoutes } from './authRoutes.js';

export function createApiRoutes() {
  const router = Router();
  const aiLimiter = createAiLimiter(); // one shared budget for all AI routes

  router.use('/auth', createAuthRoutes());
  router.get('/careers/roles', career.roles); // public, the landing page uses it

  router.get('/profile', requireAuth, profile.getProfile);
  router.put('/profile', requireAuth, validate(profileSchema), profile.saveProfile);
  router.post('/profile/extract', requireAuth, aiLimiter, uploadPdf, profile.extract);

  router.get('/careers/matches', requireAuth, career.matches);
  router.put('/careers/target', requireAuth, validate(targetSchema), career.setTarget);

  router.get('/roadmap', requireAuth, roadmap.get);
  router.post('/roadmap', requireAuth, aiLimiter, roadmap.build);
  router.patch('/roadmap/step', requireAuth, validate(stepSchema), roadmap.setStep);

  router.get('/analytics', requireAuth, analytics.overview);

  router.get('/chat', requireAuth, chat.history);
  router.post('/chat', requireAuth, aiLimiter, validate(chatSchema), chat.ask);
  router.delete('/chat', requireAuth, chat.clear);

  return router;
}
