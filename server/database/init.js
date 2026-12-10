import { initDb, queryAll, closeDb } from './connection.js';
import { env } from '../config/env.js';

async function main() {
  try {
    await initDb();
    const rows = await queryAll(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    );
    const tables = rows.map((r) => r.name);
    console.log(
      `SQLite database initialised (${env.isTurso ? `Turso: ${env.tursoDatabaseUrl}` : env.dbPath})`
    );
    console.log(`Tables (${tables.length}): ${tables.join(', ')}`);
  } catch (error) {
    console.error('Database initialisation failed:', error);
    process.exitCode = 1;
  } finally {
    closeDb();
  }
}

main();
