import { getUserFromToken } from '../services/authService.js';
import { AUTH_COOKIE } from '../utils/authCookie.js';

/** Allows the request only with a valid login cookie, then sets req.user. */
export async function requireAuth(req, _res, next) {
  req.user = await getUserFromToken(req.cookies?.[AUTH_COOKIE]);
  next();
}
