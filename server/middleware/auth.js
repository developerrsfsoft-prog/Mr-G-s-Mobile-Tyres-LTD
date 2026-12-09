import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getDb } from '../database/connection.js';

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: admin.id,
      email: admin.email,
      role: admin.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function extractToken(req) {
  if (req.cookies && req.cookies[env.cookieName]) {
    return req.cookies[env.cookieName];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function requireAdmin(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const db = getDb();
    const admin = db
      .prepare('SELECT id, name, email, role, is_active FROM admins WHERE id = ?')
      .get(payload.sub);

    if (!admin || !admin.is_active) {
      return res.status(401).json({ error: 'Invalid or disabled administrator account' });
    }

    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
  }
}

export function optionalAdmin(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    req.admin = null;
    return next();
  }
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const db = getDb();
    const admin = db
      .prepare('SELECT id, name, email, role, is_active FROM admins WHERE id = ?')
      .get(payload.sub);
    req.admin = admin && admin.is_active ? admin : null;
  } catch {
    req.admin = null;
  }
  return next();
}
