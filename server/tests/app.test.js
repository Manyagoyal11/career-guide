import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';
import { setupEnv, startFakeGemini } from './helpers.js';

const gemini = await startFakeGemini();
const db = await setupEnv({ GEMINI_API_KEY: 'fake-key', GEMINI_BASE_URL: gemini.url, GEMINI_MODEL: 'gemini-3.8-flash' });

const { createApp } = await import('../src/app.js');
const { connectDB, disconnectDB } = await import('../src/config/db.js');
const { User } = await import('../src/models/User.js');
const { Profile } = await import('../src/models/Profile.js');
const { Roadmap } = await import('../src/models/Roadmap.js');
const { ChatMessage } = await import('../src/models/ChatMessage.js');
const { addSampleProfiles, removeSampleProfiles } = await import('../src/data/sampleProfiles.js');

const PDF = Buffer.from('%PDF-1.4\nfake resume\n%%EOF');
const profile = {
  skills: ['ReactJS', 'JS', 'HTML5', 'css', 'GitHub'],
  education: [{ degree: 'B.Tech CSE', institution: 'Example College', year: '2027' }],
  projects: [{ title: 'Library app', description: 'Tracks books' }],
};
let agent;

before(() => connectDB(db.uri));
beforeEach(async () => {
  await Promise.all([User, Profile, Roadmap, ChatMessage].map((m) => m.deleteMany({})));
  gemini.requests.length = 0;
  gemini.replies.length = 0;
  agent = request.agent(createApp());
  await agent.post('/api/auth/register').send({ name: 'Asha Verma', email: 'asha@college.edu', password: 'learning2026' }).expect(201);
});
after(async () => {
  await disconnectDB();
  await gemini.stop();
  await db.stop();
});

const saveProfile = () => agent.put('/api/profile').send(profile).expect(200);
const choose = (role) => agent.put('/api/careers/target').send({ role });

test('all private routes refuse guests; the role list is public', async () => {
  const guest = request(createApp());
  for (const path of ['/profile', '/careers/matches', '/roadmap', '/analytics', '/chat']) await guest.get(`/api${path}`).expect(401);
  await guest.post('/api/profile/extract').attach('resume', PDF, 'cv.pdf').expect(401);
  const res = await guest.get('/api/careers/roles').expect(200);
  assert.equal(res.body.roles.length, 8);
});

test('a resume PDF becomes a clean draft and is not saved', async () => {
  gemini.replyJson({
    is_resume: true,
    skills: ['ReactJS', 'react', 'MySQL', ' '],
    education: [{ degree: 'B.Tech', institution: 'Example College', year: '' }],
    projects: [{ title: '', description: 'no title' }, { title: 'Shop', description: 'x'.repeat(2000) }],
    experience: [],
    interests: ['Web'],
  });
  const res = await agent.post('/api/profile/extract').attach('resume', PDF, 'cv.pdf').expect(200);
  assert.deepEqual(res.body.draft.skills, ['React', 'MySQL']);
  assert.equal(res.body.draft.projects.length, 1);
  assert.equal(res.body.draft.projects[0].description.length, 600);
  assert.equal(await Profile.countDocuments(), 0);
  await agent.put('/api/profile').send(res.body.draft).expect(200); // the draft always passes our own validation

  const { url, key, body } = gemini.requests[0];
  assert.match(url, /interactions/);
  assert.equal(key, 'fake-key');
  assert.equal(body.model, 'gemini-3.8-flash');
  assert.equal(body.store, false);
  assert.equal(body.input[0].type ?? body.input[0].content?.[0].type, 'document');
  assert.equal(body.response_format.mime_type ?? body.response_format[0]?.mime_type, 'application/json');
});

test('uploads: only real PDFs up to 5 MB, and only resumes', async () => {
  const upload = (buffer, name = 'cv.pdf') => agent.post('/api/profile/extract').attach('resume', buffer, name);
  assert.equal((await upload(Buffer.from('MZ not a pdf')).expect(415)).body.error.code, 'NOT_A_PDF');
  assert.equal((await upload(Buffer.concat([PDF, Buffer.alloc(5 * 1024 * 1024)])).expect(413)).body.error.code, 'FILE_TOO_LARGE');
  assert.equal((await agent.post('/api/profile/extract').expect(400)).body.error.code, 'FILE_MISSING');
  assert.equal(gemini.requests.length, 0);
  gemini.replyJson({ is_resume: false, skills: [], education: [], projects: [], experience: [], interests: [] });
  assert.equal((await upload(PDF).expect(422)).body.error.code, 'NOT_A_RESUME');
});

test('429 from Gemini: retried twice, then a clear message', async () => {
  gemini.replies.push({ status: 429 }, { status: 429 }, { text: 'Start with SQL.' });
  await agent.post('/api/chat').send({ message: 'What next?' }).expect(201);
  assert.equal(gemini.requests.length, 3);

  gemini.requests.length = 0;
  gemini.replies.push({ status: 429 }, { status: 429 }, { status: 429 });
  const res = await agent.post('/api/chat').send({ message: 'What next?' }).expect(429);
  assert.equal(gemini.requests.length, 3);
  assert.match(res.body.error.message, /Wait a minute/);
});

test('bad key and broken JSON give clear errors without retrying', async () => {
  gemini.replies.push({ status: 403 });
  assert.equal((await agent.post('/api/chat').send({ message: 'Hi' }).expect(503)).body.error.code, 'AI_KEY_REJECTED');
  gemini.replies.push({ text: '{"skills": [' });
  assert.equal((await agent.post('/api/profile/extract').attach('resume', PDF, 'cv.pdf').expect(502)).body.error.code, 'AI_BAD_FORMAT');
  assert.equal(gemini.requests.length, 2);
});

test('profile: skills are normalized and bad input is explained', async () => {
  const res = await saveProfile();
  assert.deepEqual(res.body.profile.skills, ['React', 'JavaScript', 'HTML', 'CSS', 'Git']);
  assert.equal(res.body.profile.matchSkills, undefined);
  const bad = await agent.put('/api/profile').send({ skills: [], projects: [{ title: '' }] }).expect(400);
  assert.ok(bad.body.error.fields.skills);
  assert.ok(bad.body.error.fields['projects.0.title']);
});

test('matches need a profile, then rank all 8 roles', async () => {
  assert.equal((await agent.get('/api/careers/matches').expect(404)).body.error.code, 'PROFILE_MISSING');
  await saveProfile();
  const { body } = await agent.get('/api/careers/matches').expect(200);
  assert.equal(body.matches.length, 8);
  assert.equal(body.matches[0].slug, 'frontend-developer');
  // HTML 3 + CSS 3 + JavaScript 3 + React 3 + Git 2 = 14 of 20
  assert.equal(body.matches[0].score, 70);
  await choose('astronaut').expect(404);
});

test('roadmap: AI text, our own order and links, progress raises the score', async () => {
  await saveProfile();
  assert.equal((await agent.post('/api/roadmap').expect(409)).body.error.code, 'TARGET_MISSING');
  await choose('frontend-developer').expect(200);
  assert.equal((await agent.get('/api/roadmap').expect(200)).body.roadmap, null);

  const step = (skill) => ({ skill, why: `Why ${skill}`, topics: ['One', 'Two'], practice: 'Build it' });
  gemini.replyJson({ steps: [step('TypeScript'), step('Blockchain'), step('Responsive Design'), step('Accessibility')] });
  const { body } = await agent.post('/api/roadmap').expect(200);
  assert.equal(body.roadmap.source, 'ai');
  assert.deepEqual(body.roadmap.steps.map((s) => s.skill), ['Responsive Design', 'TypeScript', 'REST APIs', 'Accessibility']);
  assert.ok(body.roadmap.steps.every((s) => s.resources[0].url.startsWith('https://')));
  assert.equal(body.roadmap.steps[1].why, 'Why TypeScript');
  assert.ok(body.roadmap.steps[2].why.length > 0); // skipped by the AI, filled by us

  const done = await agent.patch('/api/roadmap/step').send({ skill: 'TypeScript', done: true }).expect(200);
  assert.equal(done.body.score, 80); // 16 of 20
  assert.equal((await agent.get('/api/careers/matches')).body.matches[0].score, 80);
  await agent.patch('/api/roadmap/step').send({ skill: 'Blockchain', done: true }).expect(404);

  gemini.replies.push({ status: 403 });
  const again = await agent.post('/api/roadmap').expect(200);
  assert.equal(again.body.roadmap.source, 'standard'); // AI down: still a usable plan
  assert.equal(again.body.roadmap.steps.find((s) => s.skill === 'TypeScript').done, true);

  await agent.put('/api/profile').send({ ...profile, skills: [...profile.skills, 'a11y'] }).expect(200);
  assert.equal((await agent.get('/api/roadmap')).body.roadmap.outdated, true);
  await agent.patch('/api/roadmap/step').send({ skill: 'TypeScript', done: false }).expect(200);
});

test('chat: remembers the talk, knows the profile, keeps nothing when it fails', async () => {
  await saveProfile();
  gemini.replies.push({ text: 'Learn TypeScript.' }, { text: 'Two weeks.' });
  await agent.post('/api/chat').send({ message: 'What should I learn?' }).expect(201);
  await agent.post('/api/chat').send({ message: 'How long?' }).expect(201);
  const sent = JSON.stringify(gemini.requests[1].body);
  assert.match(sent, /Learn TypeScript\./);
  assert.match(sent, /Frontend Developer 70%/);
  assert.doesNotMatch(sent, /asha@college\.edu/);

  gemini.replies.push({ status: 400 });
  await agent.post('/api/chat').send({ message: 'Fails' }).expect(422);
  const { body } = await agent.get('/api/chat').expect(200);
  assert.deepEqual(body.messages.map((m) => m.from), ['student', 'guide', 'student', 'guide']);

  await agent.post('/api/chat').send({ message: '   ' }).expect(400);
  await agent.delete('/api/chat').expect(204);
  assert.equal((await agent.get('/api/chat')).body.messages.length, 0);
});

test('one student cannot see the data of another', async () => {
  await saveProfile();
  const other = request.agent(createApp());
  await other.post('/api/auth/register').send({ name: 'Ravi', email: 'ravi@college.edu', password: 'learning2026' }).expect(201);
  assert.equal((await other.get('/api/profile').expect(200)).body.profile, null);
});

test('the 21st AI request in 10 minutes is stopped', async () => {
  for (let i = 0; i < 20; i += 1) {
    gemini.replies.push({ text: 'ok' });
    await agent.post('/api/chat').send({ message: 'Hi' }).expect(201);
  }
  const res = await agent.post('/api/chat').send({ message: 'Hi' }).expect(429);
  assert.equal(res.body.error.code, 'RATE_LIMITED');
});

test('analytics counts match the data', async () => {
  const empty = (await agent.get('/api/analytics').expect(200)).body;
  assert.deepEqual(empty.totals, { profiles: 0, samples: 0, withCareer: 0 });
  assert.equal(empty.inDemandSkills.length, 8);
  assert.equal(empty.inDemandSkills[0].name, 'Git');

  await saveProfile();
  await choose('frontend-developer');
  let { body } = await agent.get('/api/analytics');
  assert.deepEqual(body.totals, { profiles: 1, samples: 0, withCareer: 1 });
  assert.deepEqual(body.popularRoles, [{ name: 'Frontend Developer', value: 1 }]);
  assert.deepEqual(body.commonGaps.map((g) => g.name), ['Accessibility', 'REST APIs', 'Responsive Design', 'TypeScript']);

  assert.equal(await addSampleProfiles(), 24);
  body = (await agent.get('/api/analytics')).body;
  assert.equal(body.totals.samples, 24);
  assert.equal(body.popularRoles.reduce((sum, r) => sum + r.value, 0), 25);
  assert.equal(await removeSampleProfiles(), 24);
});
