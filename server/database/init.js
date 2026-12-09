import { getDb, closeDb } from './connection.js';
import { env } from '../config/env.js';

try {
  const db = getDb();
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
    .all()
    .map((r) => r.name);

  console.log(`SQLite database initialised at: ${env.dbPath}`);
  console.log(`Tables (${tables.length}): ${tables.join(', ')}`);
} catch (error) {
  console.error('Database initialisation failed:', error);
  process.exitCode = 1;
} finally {
  closeDb();
}
