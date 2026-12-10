import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';
import { env } from '../config/env.js';
import { SCHEMA_STATEMENTS } from './schema.js';

let clientInstance = null;
let initPromise = null;

function normalizeRow(row) {
  if (!row) return null;
  const obj = {};
  for (const [key, val] of Object.entries(row)) {
    obj[key] = typeof val === 'bigint' ? Number(val) : val;
  }
  return obj;
}

export function getClient() {
  if (clientInstance) return clientInstance;

  if (env.isTurso) {
    clientInstance = createClient({
      url: env.tursoDatabaseUrl,
      authToken: env.tursoAuthToken,
    });
  } else {
    const dbDir = path.dirname(env.dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    clientInstance = createClient({
      url: pathToFileURL(env.dbPath).href,
    });
  }

  return clientInstance;
}

export async function initDb() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const client = getClient();
    // Fast-path: check if schema already exists in 1 query (crucial for fast Vercel cold starts)
    const check = await client.execute(
      "SELECT COUNT(*) AS c FROM sqlite_master WHERE type='table' AND name IN ('admins','business_settings','pages','services','locations','bookings','enquiries','testimonials','gallery_images','faqs','seo_settings','activity_logs')"
    );
    const existingCount = Number(check.rows?.[0]?.c || 0);
    if (existingCount >= 12) {
      return;
    }

    // Batch all DDL statements in a single network round-trip
    await client.batch(
      ['PRAGMA foreign_keys = ON', ...SCHEMA_STATEMENTS].map((sql) => ({ sql, args: [] })),
      'write'
    );
  })().catch((err) => {
    initPromise = null;
    throw err;
  });

  return initPromise;
}

export async function queryAll(sql, args = []) {
  await initDb();
  const res = await getClient().execute({ sql, args });
  return res.rows.map(normalizeRow);
}

export async function queryOne(sql, args = []) {
  await initDb();
  const res = await getClient().execute({ sql, args });
  return res.rows.length > 0 ? normalizeRow(res.rows[0]) : null;
}

export async function execRun(sql, args = []) {
  await initDb();
  const res = await getClient().execute({ sql, args });
  return {
    changes: res.rowsAffected ?? 0,
    lastInsertRowid: res.lastInsertRowid !== undefined ? Number(res.lastInsertRowid) : 0,
  };
}

export function closeDb() {
  if (clientInstance) {
    clientInstance.close();
    clientInstance = null;
    initPromise = null;
  }
}

export function safeJsonParse(value, fallback) {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}
