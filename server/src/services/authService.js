import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const SALT_ROUNDS = 12;
const JWT_ALGORITHM = 'HS256';

// Compared against when the email is unknown, so both cases take the same time
// and an attacker cannot tell which emails are registered.
const dummyHash = bcrypt.hash('no-such-user', SALT_ROUNDS);

const signToken = (user) =>
  jwt.sign({}, env.JWT_SECRET, {
    subject: user._id.toString(),
    expiresIn: `${env.JWT_EXPIRES_DAYS}d`,
    algorithm: JWT_ALGORITHM,
  });

export async function registerUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    const user = await User.create({ name, email, passwordHash });
    return { user: user.toPublic(), token: signToken(user) };
  } catch (err) {
    // 11000 = duplicate key. The unique index stays correct even when two
    // sign-ups with the same email arrive together.
    if (err.code === 11000) {
      throw new AppError(409, 'EMAIL_TAKEN', 'This email already has an account.', {
        email: 'This email already has an account. Log in instead.',
      });
    }
    throw err;
  }
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(password, user?.passwordHash ?? (await dummyHash));
  if (!user || !matches) {
    throw new AppError(401, 'BAD_CREDENTIALS', 'Email or password is incorrect.');
  }
  return { user: user.toPublic(), token: signToken(user) };
}

export async function getUserFromToken(token) {
  if (!token) throw new AppError(401, 'NOT_LOGGED_IN', 'Log in to continue.');

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: [JWT_ALGORITHM] });
  } catch {
    throw new AppError(401, 'SESSION_EXPIRED', 'Your session has ended. Log in again.');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new AppError(401, 'SESSION_EXPIRED', 'Your session has ended. Log in again.');
  return user;
}
