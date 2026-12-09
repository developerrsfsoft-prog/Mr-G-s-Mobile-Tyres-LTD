import { z } from 'zod';
import { getDb } from '../database/connection.js';
import { sanitizeString } from '../utils/sanitize.js';
import { logActivity } from '../utils/activityLogger.js';

const testimonialSchema = z.object({
  author_name: z.string().trim().min(2).max(100),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  review_text: z.string().trim().min(5).max(1500),
  source: z.string().trim().max(60).default('Facebook'),
  review_date: z.string().trim().max(40).optional().default(''),
  is_verified: z.union([z.boolean(), z.number()]).optional().default(true),
  is_published: z.union([z.boolean(), z.number()]).optional().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).optional().default(0),
});

function formatTestimonial(row) {
  return {
    ...row,
    is_verified: Boolean(row.is_verified),
    is_published: Boolean(row.is_published),
  };
}

export function listTestimonials(req, res, next) {
  try {
    const db = getDb();
    const includeAll = req.query.all === 'true' && Boolean(req.admin);
    const rows = includeAll
      ? db.prepare('SELECT * FROM testimonials ORDER BY sort_order ASC, id DESC').all()
      : db
          .prepare('SELECT * FROM testimonials WHERE is_published = 1 ORDER BY sort_order ASC, id DESC')
          .all();

    return res.json({ testimonials: rows.map(formatTestimonial) });
  } catch (err) {
    return next(err);
  }
}

export function createTestimonial(req, res, next) {
  try {
    const data = testimonialSchema.parse(req.body);
    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO testimonials (author_name, rating, review_text, source, review_date, is_verified, is_published, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        sanitizeString(data.author_name, 100),
        data.rating,
        sanitizeString(data.review_text, 1500),
        sanitizeString(data.source, 60),
        sanitizeString(data.review_date, 40),
        data.is_verified ? 1 : 0,
        data.is_published ? 1 : 0,
        data.sort_order
      );

    const created = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(result.lastInsertRowid);
    logActivity({
      adminId: req.admin.id,
      action: 'TESTIMONIAL_CREATED',
      entityType: 'testimonial',
      entityId: created.id,
      details: `Added review from ${created.author_name}`,
      ipAddress: req.ip,
    });
    return res.status(201).json({ testimonial: formatTestimonial(created) });
  } catch (err) {
    return next(err);
  }
}

export function updateTestimonial(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Testimonial not found' });
    }

    const data = testimonialSchema.partial().parse(req.body);
    db.prepare(
      `UPDATE testimonials SET
        author_name = ?, rating = ?, review_text = ?, source = ?, review_date = ?,
        is_verified = ?, is_published = ?, sort_order = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      data.author_name !== undefined ? sanitizeString(data.author_name, 100) : existing.author_name,
      data.rating !== undefined ? data.rating : existing.rating,
      data.review_text !== undefined ? sanitizeString(data.review_text, 1500) : existing.review_text,
      data.source !== undefined ? sanitizeString(data.source, 60) : existing.source,
      data.review_date !== undefined ? sanitizeString(data.review_date, 40) : existing.review_date,
      data.is_verified !== undefined ? (data.is_verified ? 1 : 0) : existing.is_verified,
      data.is_published !== undefined ? (data.is_published ? 1 : 0) : existing.is_published,
      data.sort_order !== undefined ? data.sort_order : existing.sort_order,
      id
    );

    const updated = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);
    logActivity({
      adminId: req.admin.id,
      action: 'TESTIMONIAL_UPDATED',
      entityType: 'testimonial',
      entityId: id,
      details: `Updated review from ${updated.author_name}`,
      ipAddress: req.ip,
    });
    return res.json({ testimonial: formatTestimonial(updated) });
  } catch (err) {
    return next(err);
  }
}

export function deleteTestimonial(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT id, author_name FROM testimonials WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Testimonial not found' });
    }
    db.prepare('DELETE FROM testimonials WHERE id = ?').run(id);
    logActivity({
      adminId: req.admin.id,
      action: 'TESTIMONIAL_DELETED',
      entityType: 'testimonial',
      entityId: id,
      details: `Deleted review from ${existing.author_name}`,
      ipAddress: req.ip,
    });
    return res.json({ message: 'Testimonial deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
