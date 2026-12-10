import fs from 'node:fs';
import path from 'node:path';
import { queryAll, closeDb } from './connection.js';
import { env } from '../config/env.js';

const TABLES = [
  'admins',
  'business_settings',
  'pages',
  'services',
  'locations',
  'bookings',
  'enquiries',
  'testimonials',
  'gallery_images',
  'faqs',
  'seo_settings',
  'activity_logs',
];

export async function createDatabaseBackup() {
  if (!fs.existsSync(env.backupDir)) {
    fs.mkdirSync(env.backupDir, { recursive: true });
  }
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

  if (!env.isTurso && fs.existsSync(env.dbPath)) {
    const filename = `mr-gs-mobile-tyres-${timestamp}.sqlite`;
    const destination = path.join(env.backupDir, filename);
    fs.copyFileSync(env.dbPath, destination);
    const stats = fs.statSync(destination);
    return {
      filename,
      path: destination,
      sizeBytes: stats.size,
      createdAt: new Date().toISOString(),
    };
  }

  // For Turso Cloud SQLite, export a complete JSON snapshot of all 12 tables
  const snapshot = { exportedAt: new Date().toISOString(), source: env.isTurso ? 'turso' : 'local', tables: {} };
  for (const table of TABLES) {
    const rows = await queryAll(`SELECT * FROM ${table}`);
    snapshot.tables[table] = rows;
  }
  const filename = `mr-gs-mobile-tyres-${timestamp}.json`;
  const destination = path.join(env.backupDir, filename);
  fs.writeFileSync(destination, JSON.stringify(snapshot, null, 2), 'utf8');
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
    .filter((file) => file.endsWith('.sqlite') || file.endsWith('.json'))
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
