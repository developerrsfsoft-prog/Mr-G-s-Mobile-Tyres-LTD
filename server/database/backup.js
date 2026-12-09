import fs from 'node:fs';
import path from 'node:path';
import { getDb, closeDb } from './connection.js';
import { env } from '../config/env.js';

export async function createDatabaseBackup() {
  const db = getDb();
  if (!fs.existsSync(env.backupDir)) {
    fs.mkdirSync(env.backupDir, { recursive: true });
  }
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `mr-gs-mobile-tyres-${timestamp}.sqlite`;
  const destination = path.join(env.backupDir, filename);

  await db.backup(destination);
  const stats = fs.statSync(destination);
  return {
    filename,
    path: destination,
    sizeBytes: stats.size,
    createdAt: new Date().toISOString(),
  };
}

export function listDatabaseBackups() {
  if (!fs.existsSync(env.backupDir)) {
    return [];
  }
  return fs
    .readdirSync(env.backupDir)
    .filter((file) => file.endsWith('.sqlite'))
    .map((file) => {
      const fullPath = path.join(env.backupDir, file);
      const stats = fs.statSync(fullPath);
      return {
        filename: file,
        sizeBytes: stats.size,
        createdAt: stats.mtime.toISOString(),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

if (process.argv[1] && process.argv[1].endsWith('backup.js')) {
  createDatabaseBackup()
    .then((result) => {
      console.log(`Database backup created: ${result.path} (${result.sizeBytes} bytes)`);
    })
    .catch((err) => {
      console.error('Backup failed:', err);
      process.exitCode = 1;
    })
    .finally(() => {
      closeDb();
    });
}
