// Adds 24 made-up student profiles so the Insights page has something to show.
// They are marked isSample, and the page tells viewers how many are samples.
//   npm run seed:demo              add or refresh them
//   npm run seed:demo -- --remove  delete them
import { connectDB, disconnectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { addSampleProfiles, removeSampleProfiles } from '../src/data/sampleProfiles.js';

await connectDB(env.MONGODB_URI);
if (process.argv.includes('--remove')) {
  console.log(`Removed ${await removeSampleProfiles()} sample profiles.`);
} else {
  console.log(`Added ${await addSampleProfiles()} sample profiles.`);
}
await disconnectDB();
