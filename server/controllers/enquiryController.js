import { z } from 'zod';
import { getDb } from '../database/connection.js';
import { sanitizeString } from '../utils/sanitize.js';
import { logActivity } from '../utils/activityLogger.js';
import { sendEnquiryNotification } from '../utils/mailer.js';

const createEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  phone: z.string().trim().max(30).optional().default(''),
  email: z.string().trim().email('Please enter a valid email address').max(150),
  subject: z.string().trim().max(150).optional().default('General Enquiry'),
  message: z.string().trim().min(10, 'Please enter a message of at least 10 characters').max(2500),
});

const updateEnquirySchema = z.object({
  status: z.enum(['New', 'Read', 'Replied', 'Archived']).optional(),
  internal_notes: z.string().max(2000).optional(),
});

export async function createEnquiry(req, res, next) {
  try {
    const data = createEnquirySchema.parse(req.body);
    const db = getDb();

    const result = db
      .prepare(
        `INSERT INTO enquiries (name, phone, email, subject, message, status)
         VALUES (?, ?, ?, ?, ?, 'New')`
      )
      .run(
        sanitizeString(data.name, 120),
        sanitizeString(data.phone, 30),
        sanitizeString(data.email, 150),
        sanitizeString(data.subject || 'General Enquiry', 150),
        sanitizeString(data.message, 2500)
      );

    const created = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(result.lastInsertRowid);

    logActivity({
      action: 'ENQUIRY_CREATED',
      entityType: 'enquiry',
      entityId: created.id,
      details: `New contact enquiry from ${created.name} (${created.subject})`,
      ipAddress: req.ip,
    });

    await sendEnquiryNotification(created);

    return res.status(201).json({
      enquiry: created,
      message: 'Thank you for getting in touch. We have received your message and will reply shortly.',
    });
  } catch (err) {
    return next(err);
  }
}

export function listEnquiries(req, res, next) {
  try {
    const db = getDb();
    const { status } = req.query;
    const rows =
      status && status !== 'All'
        ? db.prepare('SELECT * FROM enquiries WHERE status = ? ORDER BY created_at DESC, id DESC').all(status)
        : db.prepare('SELECT * FROM enquiries ORDER BY created_at DESC, id DESC').all();
    return res.json({ enquiries: rows });
  } catch (err) {
    return next(err);
  }
}

export function updateEnquiry(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }

    const data = updateEnquirySchema.parse(req.body);
    db.prepare(
      `UPDATE enquiries SET status = ?, internal_notes = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(
      data.status ?? existing.status,
      data.internal_notes !== undefined ? sanitizeString(data.internal_notes, 2000) : existing.internal_notes,
      id
    );

    const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
    logActivity({
      adminId: req.admin.id,
      action: 'ENQUIRY_UPDATED',
      entityType: 'enquiry',
      entityId: id,
      details: `Updated enquiry #${id} status to ${updated.status}`,
      ipAddress: req.ip,
    });
    return res.json({ enquiry: updated });
  } catch (err) {
    return next(err);
  }
}

export function deleteEnquiry(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT id FROM enquiries WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Enquiry not found' });
    }
    db.prepare('DELETE FROM enquiries WHERE id = ?').run(id);
    logActivity({
      adminId: req.admin.id,
      action: 'ENQUIRY_DELETED',
      entityType: 'enquiry',
      entityId: id,
      details: `Deleted enquiry #${id}`,
      ipAddress: req.ip,
    });
    return res.json({ message: 'Enquiry deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
