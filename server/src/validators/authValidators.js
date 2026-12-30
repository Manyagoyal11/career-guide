import { z } from 'zod';

const email = z
  .string({ error: 'Enter your email address.' })
  .trim()
  .toLowerCase()
  .max(254, 'This email address is too long.')
  .pipe(z.email('Enter a valid email, like asha@college.edu.'));

export const registerSchema = z.object({
  name: z
    .string({ error: 'Enter your name.' })
    .trim()
    .min(2, 'Name needs at least 2 characters.')
    .max(60, 'Name can have at most 60 characters.'),
  email,
  password: z
    .string({ error: 'Enter a password.' })
    .min(8, 'Password needs at least 8 characters.')
    // bcrypt only reads the first 72 bytes, so longer passwords are rejected.
    .refine((v) => Buffer.byteLength(v, 'utf8') <= 72, 'Password is too long (72 bytes at most).')
    .refine((v) => /\p{L}/u.test(v) && /\d/.test(v), 'Password needs at least one letter and one number.'),
});

export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Enter your password.' }).min(1, 'Enter your password.').max(200, 'Password is too long.'),
});
