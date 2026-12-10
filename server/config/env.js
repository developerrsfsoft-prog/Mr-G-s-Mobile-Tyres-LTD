import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(SERVER_ROOT, '..');

dotenv.config({ path: path.join(PROJECT_ROOT, '.env') });

const isVercel = process.env.VERCEL === '1' || Boolean(process.env.VERCEL_ENV);
const tursoDatabaseUrl = (process.env.TURSO_DATABASE_URL || '').trim();
const tursoAuthToken = (process.env.TURSO_AUTH_TOKEN || '').trim();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production' || isVercel,
  isVercel,
  port: Number(process.env.PORT || 5050),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5175',
  siteUrl: (
    process.env.SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5175')
  ).replace(/\/+$/, ''),
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production' && !isVercel
      ? ''
      : 'dev-only-mrgs-secret-do-not-use-in-production-32chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  cookieName: process.env.COOKIE_NAME || 'mrgs_admin_token',
  tursoDatabaseUrl,
  tursoAuthToken,
  isTurso: Boolean(tursoDatabaseUrl),
  dbPath: isVercel
    ? '/tmp/mr-gs-mobile-tyres.sqlite'
    : path.resolve(SERVER_ROOT, process.env.DB_PATH || './database/mr-gs-mobile-tyres.sqlite'),
  backupDir: isVercel
    ? '/tmp/mr-gs-backups'
    : path.resolve(SERVER_ROOT, process.env.BACKUP_DIR || './database/backups'),
  uploadsDir: isVercel ? '/tmp/mr-gs-uploads' : path.resolve(SERVER_ROOT, 'uploads'),
  clientDistDir: path.resolve(PROJECT_ROOT, 'client', 'dist'),
  adminSeed: {
    name: process.env.ADMIN_NAME || "Mr G's Admin",
    email: process.env.ADMIN_EMAIL || '',
    password: process.env.ADMIN_PASSWORD || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || "Mr G's Mobile Tyres LTD <mrgsmobiletyres@gmail.com>",
    bookingNotifyEmail: process.env.BOOKING_NOTIFY_EMAIL || 'mrgsmobiletyres@gmail.com',
  },
};

if (env.isProduction && !isVercel && (!env.jwtSecret || env.jwtSecret.length < 32)) {
  throw new Error('JWT_SECRET must be set to a strong secret (>= 32 chars) in production.');
}
