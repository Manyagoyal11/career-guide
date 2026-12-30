import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

const tooMany = (message) => (_req, _res, next) => next(new AppError(429, 'RATE_LIMITED', message));

/** Slows down password guessing: 10 failed logins per email and IP in 15 minutes. */
export const createLoginLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    // The email is part of the key, so one student cannot block a whole lab that shares an IP.
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.email ?? '').trim().toLowerCase().slice(0, 254)}`,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: tooMany('Too many failed logins. Wait 15 minutes, then try again.'),
  });

/** A whole lab can share one IP, so this limit is generous. */
export const createRegisterLimiter = () =>
  rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: tooMany('Too many sign-ups from this network. Try again in an hour.'),
  });

/** AI calls cost quota: 20 per student in 10 minutes, across all AI routes. */
export const createAiLimiter = () =>
  rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: 20,
    keyGenerator: (req) => req.user.id,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: tooMany('You have used the AI 20 times in 10 minutes. Take a short break, then try again.'),
  });
