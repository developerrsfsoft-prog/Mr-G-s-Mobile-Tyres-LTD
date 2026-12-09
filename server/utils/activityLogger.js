import { getDb } from '../database/connection.js';

export function logActivity({ adminId = null, action, entityType, entityId = '', details = '', ipAddress = '' }) {
  try {
    const db = getDb();
    db.prepare(
      `INSERT INTO activity_logs (admin_id, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(adminId, action, entityType, String(entityId || ''), details, ipAddress);
  } catch (err) {
    console.error('Failed to write activity log:', err.message);
  }
}
