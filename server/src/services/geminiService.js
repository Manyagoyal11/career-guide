import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

// If one model is busy or missing, the next one is asked. The first is GEMINI_MODEL from .env.
const MODELS = [...new Set([env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'])].slice(0, 3);
const PAUSE_MS = env.isTest ? 5 : 1_500;

// One model gets up to 50 seconds. All tries together stay under 110, because Vercel gives up at 120.
const ONE_TRY_MS = env.isTest ? 1_500 : 50_000;
const ALL_TRIES_MS = env.isTest ? 10_000 : 110_000;
const MIN_TRY_MS = env.isTest ? 0 : 8_000;

let client;
function getClient() {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(503, 'AI_NOT_CONFIGURED', 'AI is not set up on this server yet. Add GEMINI_API_KEY to server/.env and restart.');
  }
  client ??= new GoogleGenAI({
    apiKey: env.GEMINI_API_KEY,
    ...(env.GEMINI_BASE_URL && { httpOptions: { baseUrl: env.GEMINI_BASE_URL } }),
  });
  return client;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isTimeout = (err) => !err.status && /timed? ?out/i.test(`${err.name} ${err.message}`);
const worthAnotherModel = (err) => isTimeout(err) || [404, 429, 500, 502, 503, 504].includes(err.status);

function toAppError(err) {
  const status = err.status;
  if (isTimeout(err)) {
    return new AppError(504, 'AI_TIMEOUT', 'The AI took too long to answer. Check your internet connection, then try again.');
  }
  if (status === 429) {
    return new AppError(429, 'AI_BUSY', 'The AI has reached its request limit. Wait a minute, then try again.');
  }
  if (status === 401 || status === 403 || /api key/i.test(err.message)) {
    return new AppError(503, 'AI_KEY_REJECTED', 'The AI key was rejected. Check GEMINI_API_KEY in server/.env.');
  }
  if (status === 400) return new AppError(422, 'AI_BAD_INPUT', 'The AI could not read this input.');
  if (status === 404) {
    return new AppError(503, 'AI_MODEL_MISSING', 'The AI model was not found. Check GEMINI_MODEL in server/.env.');
  }
  if (status >= 500) {
    return new AppError(503, 'AI_OVERLOADED', 'The AI servers are overloaded right now. Try again in a few minutes.');
  }
  return new AppError(502, 'AI_FAILED', 'Could not reach the AI. Check the internet connection of the server, then try again.');
}

/** Sends one request. When a model is busy (429, 503), slow or missing, asks the next model. */
async function send(params) {
  const ai = getClient();
  const deadline = Date.now() + ALL_TRIES_MS;

  for (const [i, model] of MODELS.entries()) {
    try {
      const result = await ai.interactions.create(
        { model, store: false, ...params }, // store: false = Google keeps no conversation state
        { timeout: Math.min(ONE_TRY_MS, deadline - Date.now()), maxRetries: 0 },
      );
      if (!result.output_text) throw new AppError(502, 'AI_FAILED', 'The AI sent an empty answer. Try again.');
      return result.output_text;
    } catch (err) {
      if (err instanceof AppError) throw err;
      // Log the cause for developers, never the prompt (it holds personal data).
      console.error(`[gemini] model=${model} status=${err.status ?? 'none'} ${String(err.message).slice(0, 300)}`);
      const timeLeft = deadline - Date.now() - PAUSE_MS;
      if (i === MODELS.length - 1 || !worthAnotherModel(err) || timeLeft < MIN_TRY_MS) throw toAppError(err);
      await sleep(PAUSE_MS);
    }
  }
  throw new AppError(502, 'AI_FAILED', 'The AI did not answer. Try again in a moment.');
}

/** Asks for JSON in the shape of a Zod schema, then checks the answer against it. */
export async function askForJson({ system, input, schema, thinking = 'low' }) {
  const { $schema, ...jsonSchema } = z.toJSONSchema(schema);
  const text = await send({
    system_instruction: system,
    input,
    generation_config: { thinking_level: thinking },
    response_format: { type: 'text', mime_type: 'application/json', schema: jsonSchema },
  });
  try {
    return schema.parse(JSON.parse(text));
  } catch {
    throw new AppError(502, 'AI_BAD_FORMAT', 'The AI answer was incomplete. Try again.');
  }
}

export function askForText({ system, input }) {
  return send({ system_instruction: system, input, generation_config: { thinking_level: 'low' } });
}