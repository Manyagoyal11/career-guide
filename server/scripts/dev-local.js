// Runs the API with a temporary in-memory MongoDB, so you can try the app
// before setting up Atlas. All data is lost when it stops.
import { randomBytes } from 'node:crypto';
import 'dotenv/config';
import { MongoMemoryServer } from 'mongodb-memory-server';

console.log('Starting temporary MongoDB (the first run downloads it, this can take a few minutes)...');
const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri('career_guide');
if ((process.env.JWT_SECRET ?? '').length < 32) process.env.JWT_SECRET = randomBytes(48).toString('hex');

await import('../src/server.js');
const { addSampleProfiles } = await import('../src/data/sampleProfiles.js');
console.log(`Added ${await addSampleProfiles()} sample profiles for the Insights page.`);
console.log('Temporary database: your data is lost when you stop this command.');
