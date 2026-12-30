import { env } from '../config/env.js';

export const AUTH_COOKIE = 'cg_token';

const base = {
  httpOnly: true, // JavaScript in the browser cannot read it, so XSS cannot steal it
  sameSite: 'lax', // not sent with cross-site POST requests, which blocks CSRF
  secure: env.isProduction, // HTTPS only once deployed
  path: '/',
};

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, { ...base, maxAge: env.JWT_EXPIRES_DAYS * 24 * 60 * 60 * 1000 });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, base);
}
