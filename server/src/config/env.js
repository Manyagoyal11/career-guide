import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5050),
  MONGODB_URI: z
    .string({ error: 'is missing' })
    .regex(/^mongodb(\+srv)?:\/\//, 'must start with mongodb:// or mongodb+srv://'),
  JWT_SECRET: z.string({ error: 'is missing' }).min(32, 'must be at least 32 characters'),
  JWT_EXPIRES_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  GEMINI_API_KEY: z.string().trim().default(''), // optional: the app runs without it, AI features say so
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-3.8-flash'),
  GEMINI_BASE_URL: z.url().optional(), // only used by the tests
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  // Print names and reasons only, never the values.
  console.error('Server cannot start. Check server/.env:');
  for (const issue of result.error.issues) {
    console.error(`  ${issue.path.join('.')} ${issue.message}`);
  }
  process.exit(1);
}

export const env = Object.freeze({
  ...result.data,
  isProduction: result.data.NODE_ENV === 'production',
  isTest: result.data.NODE_ENV === 'test',
});
