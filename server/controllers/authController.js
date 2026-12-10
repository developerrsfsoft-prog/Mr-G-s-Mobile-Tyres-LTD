import { z } from 'zod';
import { queryOne, execRun } from '../database/connection.js';
import { env } from '../config/env.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signAdminToken } from '../middleware/auth.js';
import { logActivity } from '../utils/activityLogger.js';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(10, 'New password must be at least 10 characters long'),
});

export async function loginAdmin(req, res, next) {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const admin = await queryOne(
      'SELECT id, name, email, password_hash, role, is_active FROM admins WHERE LOWER(email) = LOWER(?)',
      [email]
    );

    if (!admin || !admin.is_active) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await verifyPassword(password, admin.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    await execRun(
      `UPDATE admins SET last_login_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`,
      [admin.id]
    );

    const token = signAdminToken(admin);

    res.cookie(env.cookieName, token, {
      httpOnly: true,
      secure: env.isProduction,
      sameSite: 'lax',
      maxAge: 12 * 60 * 60 * 1000,
      path: '/',
    });

    await logActivity({
      adminId: admin.id,
      action: 'LOGIN',
      entityType: 'admin',
      entityId: admin.id,
      details: `Admin ${admin.email} signed in`,
      ipAddress: req.ip,
    });

    return res.json({
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function logoutAdmin(req, res) {
  if (req.admin) {
    await logActivity({
      adminId: req.admin.id,
      action: 'LOGOUT',
      entityType: 'admin',
      entityId: req.admin.id,
      details: `Admin ${req.admin.email} signed out`,
      ipAddress: req.ip,
    });
  }

  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    path: '/',
  });

  return res.json({ message: 'Signed out successfully' });
}

export function getCurrentAdmin(req, res) {
  return res.json({ admin: req.admin });
}

export async function updateAdminPassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const admin = await queryOne('SELECT id, password_hash FROM admins WHERE id = ?', [req.admin.id]);

    const valid = await verifyPassword(currentPassword, admin.password_hash);
    if (!valid) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    const newHash = await hashPassword(newPassword);
    await execRun(`UPDATE admins SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`, [
      newHash,
      req.admin.id,
    ]);

    await logActivity({
      adminId: req.admin.id,
      action: 'UPDATE_PASSWORD',
      entityType: 'admin',
      entityId: req.admin.id,
      details: 'Administrator updated password',
      ipAddress: req.ip,
    });

    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    return next(err);
  }
}
