import { z } from 'zod';
import { getDb } from '../database/connection.js';
import { sanitizeString } from '../utils/sanitize.js';
import { logActivity } from '../utils/activityLogger.js';

const faqSchema = z.object({
  category: z.string().trim().min(2).max(80),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(2000),
  service_id: z.coerce.number().int().positive().nullable().optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional().default(0),
  is_featured: z.union([z.boolean(), z.number()]).optional().default(false),
  is_published: z.union([z.boolean(), z.number()]).optional().default(true),
});

function formatFaq(row) {
  return {
    ...row,
    is_featured: Boolean(row.is_featured),
    is_published: Boolean(row.is_published),
  };
}

export function listFaqs(req, res, next) {
  try {
    const db = getDb();
    const includeAll = req.query.all === 'true' && Boolean(req.admin);
    const featuredOnly = req.query.featured === 'true';

    let sql = 'SELECT * FROM faqs';
    const conditions = [];
    if (!includeAll) conditions.push('is_published = 1');
    if (featuredOnly) conditions.push('is_featured = 1');
    if (conditions.length) sql += ` WHERE ${conditions.join(' AND ')}`;
    sql += ' ORDER BY sort_order ASC, id ASC';

    const rows = db.prepare(sql).all();
    return res.json({ faqs: rows.map(formatFaq) });
  } catch (err) {
    return next(err);
  }
}

export function createFaq(req, res, next) {
  try {
    const data = faqSchema.parse(req.body);
    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO faqs (category, question, answer, service_id, sort_order, is_featured, is_published)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        sanitizeString(data.category, 80),
        sanitizeString(data.question, 300),
        sanitizeString(data.answer, 2000),
        data.service_id ?? null,
        data.sort_order,
        data.is_featured ? 1 : 0,
        data.is_published ? 1 : 0
      );

    const created = db.prepare('SELECT * FROM faqs WHERE id = ?').get(result.lastInsertRowid);

    logActivity({
      adminId: req.admin.id,
      action: 'FAQ_CREATED',
      entityType: 'faq',
      entityId: created.id,
      details: `Added FAQ in "${created.category}"`,
      ipAddress: req.ip,
    });

    return res.status(201).json({ faq: formatFaq(created) });
  } catch (err) {
    return next(err);
  }
}

export function updateFaq(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM faqs WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'FAQ not found' });
    }

    const data = faqSchema.partial().parse(req.body);
    db.prepare(
      `UPDATE faqs SET
        category = ?, question = ?, answer = ?, service_id = ?,
        sort_order = ?, is_featured = ?, is_published = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      data.category !== undefined ? sanitizeString(data.category, 80) : existing.category,
      data.question !== undefined ? sanitizeString(data.question, 300) : existing.question,
      data.answer !== undefined ? sanitizeString(data.answer, 2000) : existing.answer,
      data.service_id !== undefined ? data.service_id : existing.service_id,
      data.sort_order !== undefined ? data.sort_order : existing.sort_order,
      data.is_featured !== undefined ? (data.is_featured ? 1 : 0) : existing.is_featured,
      data.is_published !== undefined ? (data.is_published ? 1 : 0) : existing.is_published,
      id
    );

    const updated = db.prepare('SELECT * FROM faqs WHERE id = ?').get(id);
    logActivity({
      adminId: req.admin.id,
      action: 'FAQ_UPDATED',
      entityType: 'faq',
      entityId: id,
      details: `Updated FAQ #${id}`,
      ipAddress: req.ip,
    });

    return res.json({ faq: formatFaq(updated) });
  } catch (err) {
    return next(err);
  }
}

export function deleteFaq(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT id FROM faqs WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'FAQ not found' });
    }
    db.prepare('DELETE FROM faqs WHERE id = ?').run(id);
    logActivity({
      adminId: req.admin.id,
      action: 'FAQ_DELETED',
      entityType: 'faq',
      entityId: id,
      details: `Deleted FAQ #${id}`,
      ipAddress: req.ip,
    });
    return res.json({ message: 'FAQ deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
