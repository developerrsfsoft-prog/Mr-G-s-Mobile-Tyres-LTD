import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { initDb, queryOne, execRun, closeDb } from '../database/connection.js';
import { hashPassword } from './password.js';

async function main() {
  const rl = readline.createInterface({ input, output });
  try {
    const name = (await rl.question('Admin full name: ')).trim();
    const email = (await rl.question('Admin email: ')).trim().toLowerCase();
    const password = (await rl.question('Admin password (min 10 chars): ')).trim();

    if (!name || !email || password.length < 10) {
      console.error('Invalid input. Name, email, and a password of at least 10 characters are required.');
      process.exitCode = 1;
      return;
    }

    await initDb();
    const passwordHash = await hashPassword(password);
    const existing = await queryOne('SELECT id FROM admins WHERE LOWER(email) = LOWER(?)', [email]);

    if (existing) {
      await execRun(
        `UPDATE admins SET name = ?, password_hash = ?, is_active = 1, updated_at = datetime('now') WHERE id = ?`,
        [name, passwordHash, existing.id]
      );
      console.log(`Updated existing admin account for ${email}.`);
    } else {
      await execRun(
        `INSERT INTO admins (name, email, password_hash, role, is_active) VALUES (?, ?, ?, 'super_admin', 1)`,
        [name, email, passwordHash]
      );
      console.log(`Created new super_admin account for ${email}.`);
    }
  } finally {
    rl.close();
    closeDb();
  }
}

main();
