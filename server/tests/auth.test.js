import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { setupEnv } from './helpers.js';

const db = await setupEnv();
const SECRET = process.env.JWT_SECRET;

const { createApp } = await import('../src/app.js');
const { connectDB, disconnectDB } = await import('../src/config/db.js');
const { User } = await import('../src/models/User.js');

const asha = { name: 'Asha Verma', email: 'asha@college.edu', password: 'learning2026' };
let app;

before(() => connectDB(db.uri));
beforeEach(async () => {
  await User.deleteMany({});
  app = createApp(); // fresh rate-limit counters
});
after(async () => {
  await disconnectDB();
  await db.stop();
});

const register = (body = asha) => request(app).post('/api/auth/register').send(body);
const login = (body) => request(app).post('/api/auth/login').send(body);

test('health check reports ok', async () => {
  const res = await request(app).get('/api/health').expect(200);
  assert.equal(res.body.status, 'ok');
});

test('register creates a user, hashes the password and sets a safe cookie', async () => {
  const res = await register().expect(201);
  assert.equal(res.body.user.email, asha.email);
  assert.ok(!JSON.stringify(res.body).includes('assword'));

  const cookie = res.headers['set-cookie'][0];
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);

  const saved = await User.findOne({ email: asha.email }).select('+passwordHash');
  assert.match(saved.passwordHash, /^\$2b\$12\$/);
});

test('register returns one message per invalid field', async () => {
  const res = await register({ name: 'A', email: 'nope', password: 'short' }).expect(400);
  assert.deepEqual(Object.keys(res.body.error.fields).sort(), ['email', 'name', 'password']);
});

test('register rejects passwords longer than bcrypt can read', async () => {
  const res = await register({ ...asha, password: `a1${'x'.repeat(71)}` }).expect(400);
  assert.ok(res.body.error.fields.password);
});

test('the same email cannot register twice, even with different case', async () => {
  await register().expect(201);
  const res = await register({ ...asha, email: 'ASHA@College.edu' }).expect(409);
  assert.equal(res.body.error.code, 'EMAIL_TAKEN');
});

test('two simultaneous sign-ups with one email create one user', async () => {
  const results = await Promise.all([register(), register()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  assert.equal(await User.countDocuments(), 1);
});

test('login works, and wrong email and wrong password look the same', async () => {
  await register();
  await login({ email: ' Asha@college.edu ', password: asha.password }).expect(200);
  const wrongPassword = await login({ email: asha.email, password: 'wrong1234' }).expect(401);
  const wrongEmail = await login({ email: 'ghost@college.edu', password: 'wrong1234' }).expect(401);
  assert.deepEqual(wrongPassword.body, wrongEmail.body);
});

test('login rejects a MongoDB operator in place of a string', async () => {
  await register();
  await login({ email: { $ne: null }, password: { $ne: null } }).expect(400);
});

test('/me needs a login and stops working after logout', async () => {
  const agent = request.agent(app);
  await agent.get('/api/auth/me').expect(401);
  await agent.post('/api/auth/register').send(asha).expect(201);
  const res = await agent.get('/api/auth/me').expect(200);
  assert.equal(res.body.user.name, asha.name);
  await agent.post('/api/auth/logout').expect(204);
  await agent.get('/api/auth/me').expect(401);
});

test('/me rejects forged, expired and deleted-user tokens', async () => {
  await register();
  const user = await User.findOne({ email: asha.email });
  const call = (token) => request(app).get('/api/auth/me').set('Cookie', `cg_token=${token}`);
  const sign = (secret, expiresIn) => jwt.sign({}, secret, { subject: user.id, expiresIn });

  await call(sign('another-secret-that-is-also-32-characters', '1h')).expect(401);
  await call(sign(SECRET, -10)).expect(401);
  const valid = sign(SECRET, '1h');
  await call(valid).expect(200);
  await User.deleteMany({});
  await call(valid).expect(401);
});

test('the 11th failed login is blocked with a clear message', async () => {
  const attempt = () => login({ email: asha.email, password: 'wrong1234' });
  for (let i = 0; i < 10; i += 1) await attempt().expect(401);
  const res = await attempt().expect(429);
  assert.match(res.body.error.message, /15 minutes/);
});

test('broken JSON and unknown routes give JSON errors', async () => {
  const bad = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{oops').expect(400);
  assert.equal(bad.body.error.code, 'INVALID_JSON');
  const missing = await request(app).get('/api/nothing').expect(404);
  assert.equal(missing.body.error.code, 'NOT_FOUND');
});
