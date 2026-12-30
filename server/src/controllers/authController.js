import * as authService from '../services/authService.js';
import { clearAuthCookie, setAuthCookie } from '../utils/authCookie.js';

// Express 5 forwards errors from async handlers to errorHandler by itself.

export async function register(req, res) {
  const { user, token } = await authService.registerUser(req.body);
  setAuthCookie(res, token);
  res.status(201).json({ user });
}

export async function login(req, res) {
  const { user, token } = await authService.loginUser(req.body);
  setAuthCookie(res, token);
  res.json({ user });
}

export function logout(_req, res) {
  clearAuthCookie(res);
  res.status(204).end();
}

export function me(req, res) {
  res.json({ user: req.user.toPublic() });
}
