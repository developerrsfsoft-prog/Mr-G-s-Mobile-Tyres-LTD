import { initDb, queryOne } from '../server/database/connection.js';
import { seedDatabase } from '../server/database/seed.js';
import { createApp } from '../server/app.js';

let initializedPromise = null;
const app = createApp();

async function ensureReady() {
  if (!initializedPromise) {
    initializedPromise = (async () => {
      await initDb();
      const settings = await queryOne('SELECT id FROM business_settings WHERE id = 1');
      if (!settings) {
        await seedDatabase();
      }
    })().catch((err) => {
      initializedPromise = null;
      throw err;
    });
  }
  return initializedPromise;
}

export default async function handler(req, res) {
  try {
    await ensureReady();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel Handler Error]', err);
    return res.status(500).json({ error: 'Server initialization failed', detail: err.message });
  }
}
