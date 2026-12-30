import { createServer } from 'node:http';

/** Points the app at a test database. Set MONGO_TEST_URI to use your own; its data is deleted. */
export async function setupEnv(extra = {}) {
  let mongo;
  let uri = process.env.MONGO_TEST_URI;
  if (!uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    mongo = await MongoMemoryServer.create();
    uri = mongo.getUri('career_guide_test');
  }
  Object.assign(process.env, {
    NODE_ENV: 'test',
    MONGODB_URI: uri,
    JWT_SECRET: 'test-only-secret-that-is-longer-than-32-chars',
    ...extra,
  });
  return { uri, stop: () => mongo?.stop() };
}

/** A local stand-in for Gemini, so the real SDK can be tested without a key. */
export async function startFakeGemini() {
  const fake = { requests: [], replies: [] };
  const server = createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      fake.requests.push({ url: req.url, key: req.headers['x-goog-api-key'], body: JSON.parse(Buffer.concat(chunks).toString()) });
      const { status = 200, text, headers = {} } = fake.replies.shift() ?? { status: 500 };
      res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
      res.end(
        JSON.stringify(
          status === 200
            ? { id: 'fake', status: 'completed', steps: [{ type: 'model_output', content: [{ type: 'text', text }] }] }
            : { error: { code: status, message: 'fake failure' } },
        ),
      );
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  fake.url = `http://127.0.0.1:${server.address().port}`;
  fake.replyJson = (value) => fake.replies.push({ text: JSON.stringify(value) });
  fake.stop = () => new Promise((resolve) => { server.closeAllConnections(); server.close(resolve); });
  return fake;
}
