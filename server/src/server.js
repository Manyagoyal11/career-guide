import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

try {
  await connectDB(env.MONGODB_URI);
  console.log('MongoDB connected');
} catch (err) {
  console.error(`MongoDB connection failed: ${err.message}`);
  console.error('Check MONGODB_URI in server/.env and allow your IP in Atlas > Network Access.');
  process.exit(1);
}

const server = createApp().listen(env.PORT, (err) => {
  if (err) {
    console.error(`Could not start on port ${env.PORT}: ${err.message}`);
    process.exit(1);
  }
  console.log(`API running on http://localhost:${env.PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    server.closeIdleConnections();
  });
}
