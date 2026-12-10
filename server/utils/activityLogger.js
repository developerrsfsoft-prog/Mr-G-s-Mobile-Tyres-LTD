import { execRun } from '../database/connection.js';

export async function logActivity({ adminId = null, action, entityType, entityId = '', details = '', ipAddress = '' }) {
  try {
    await execRun(
      `INSERT INTO activity_logs (admin_id, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [adminId, action, entityType, String(entityId || ''), details, ipAddress]
    );
  } catch (err) {
    console.error('Failed to write activity log:', err.message);
  }
}
