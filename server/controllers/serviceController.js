import { z } from 'zod';
import { getDb, safeJsonParse } from '../database/connection.js';
import { sanitizeSlug, sanitizeString, sanitizeUrl } from '../utils/sanitize.js';
import { logActivity } from '../utils/activityLogger.js';

const serviceSchema = z.object({
  slug: z.string().trim().min(2).max(120).optional(),
  name: z.string().trim().min(2, 'Service name is required').max(120),
  category: z.string().trim().min(2).max(80).default('Mobile Tyre Services'),
  short_description: z.string().trim().min(10).max(500),
  hero_heading: z.string().trim().min(3).max(180),
  hero_subheading: z.string().trim().max(400).optional().default(''),
  full_description: z.string().trim().min(15).max(8000),
  image_url: z.string().trim().max(400).optional().default(''),
  image_alt: z.string().trim().max(240).optional().default(''),
  icon_name: z.string().trim().max(40).optional().default('Wrench'),
  benefits: z.array(z.string().trim().min(1).max(300)).optional().default([]),
  process_steps: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(160),
        description: z.string().trim().min(1).max(600),
      })
    )
    .optional()
    .default([]),
  faqs: z
    .array(
      z.object({
        question: z.string().trim().min(1).max(300),
        answer: z.string().trim().min(1).max(1500),
      })
    )
    .optional()
    .default([]),
  vehicle_types: z.array(z.string().trim().min(1).max(100)).optional().default([]),
  cta_text: z.string().trim().max(80).optional().default('Book This Service'),
  seo_title: z.string().trim().max(180).optional().default(''),
  meta_description: z.string().trim().max(320).optional().default(''),
  sort_order: z.coerce.number().int().min(0).max(999).optional().default(0),
  is_featured: z.union([z.boolean(), z.number()]).optional().default(true),
  is_published: z.union([z.boolean(), z.number()]).optional().default(true),
});

function formatService(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    short_description: row.short_description,
    hero_heading: row.hero_heading,
    hero_subheading: row.hero_subheading,
    full_description: row.full_description,
    image_url: row.image_url,
    image_alt: row.image_alt,
    icon_name: row.icon_name,
    benefits: safeJsonParse(row.benefits_json, []),
    process_steps: safeJsonParse(row.process_steps_json, []),
    faqs: safeJsonParse(row.faqs_json, []),
    vehicle_types: safeJsonParse(row.vehicle_types_json, []),
    cta_text: row.cta_text,
    seo_title: row.seo_title,
    meta_description: row.meta_description,
    sort_order: row.sort_order,
    is_featured: Boolean(row.is_featured),
    is_published: Boolean(row.is_published),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function listServices(req, res, next) {
  try {
    const db = getDb();
    const includeAll = req.query.all === 'true' && Boolean(req.admin);
    const rows = includeAll
      ? db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all()
      : db.prepare('SELECT * FROM services WHERE is_published = 1 ORDER BY sort_order ASC, id ASC').all();

    return res.json({ services: rows.map(formatService) });
  } catch (err) {
    return next(err);
  }
}

export function getServiceBySlug(req, res, next) {
  try {
    const db = getDb();
    const { slug } = req.params;
    const isNumeric = /^\d+$/.test(slug);
    const row = isNumeric
      ? db.prepare('SELECT * FROM services WHERE id = ?').get(Number(slug))
      : db.prepare('SELECT * FROM services WHERE slug = ?').get(slug);

    if (!row || (!row.is_published && !req.admin)) {
      return res.status(404).json({ error: 'Service not found' });
    }

    return res.json({ service: formatService(row) });
  } catch (err) {
    return next(err);
  }
}

export function createService(req, res, next) {
  try {
    const data = serviceSchema.parse(req.body);
    const slug = sanitizeSlug(data.slug || data.name);
    if (!slug) {
      return res.status(400).json({ error: 'Valid slug could not be generated from name' });
    }

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO services (
          slug, name, category, short_description, hero_heading, hero_subheading,
          full_description, image_url, image_alt, icon_name,
          benefits_json, process_steps_json, faqs_json, vehicle_types_json,
          cta_text, seo_title, meta_description, sort_order, is_featured, is_published, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        sanitizeString(data.name, 120),
        sanitizeString(data.category, 80),
        sanitizeString(data.short_description, 500),
        sanitizeString(data.hero_heading, 180),
        sanitizeString(data.hero_subheading, 400),
        sanitizeString(data.full_description, 8000),
        sanitizeUrl(data.image_url),
        sanitizeString(data.image_alt, 240),
        sanitizeString(data.icon_name, 40),
        JSON.stringify(data.benefits),
        JSON.stringify(data.process_steps),
        JSON.stringify(data.faqs),
        JSON.stringify(data.vehicle_types),
        sanitizeString(data.cta_text, 80),
        sanitizeString(data.seo_title, 180),
        sanitizeString(data.meta_description, 320),
        data.sort_order,
        data.is_featured ? 1 : 0,
        data.is_published ? 1 : 0,
        req.admin.id
      );

    const created = db.prepare('SELECT * FROM services WHERE id = ?').get(result.lastInsertRowid);

    logActivity({
      adminId: req.admin.id,
      action: 'SERVICE_CREATED',
      entityType: 'service',
      entityId: created.id,
      details: `Created service "${created.name}" (/${created.slug})`,
      ipAddress: req.ip,
    });

    return res.status(201).json({ service: formatService(created) });
  } catch (err) {
    return next(err);
  }
}

export function updateService(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Service not found' });
    }

    const data = serviceSchema.partial().parse(req.body);
    const nextSlug = data.slug ? sanitizeSlug(data.slug) : existing.slug;

    db.prepare(
      `UPDATE services SET
        slug = ?, name = ?, category = ?, short_description = ?, hero_heading = ?, hero_subheading = ?,
        full_description = ?, image_url = ?, image_alt = ?, icon_name = ?,
        benefits_json = ?, process_steps_json = ?, faqs_json = ?, vehicle_types_json = ?,
        cta_text = ?, seo_title = ?, meta_description = ?, sort_order = ?,
        is_featured = ?, is_published = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      nextSlug || existing.slug,
      data.name !== undefined ? sanitizeString(data.name, 120) : existing.name,
      data.category !== undefined ? sanitizeString(data.category, 80) : existing.category,
      data.short_description !== undefined ? sanitizeString(data.short_description, 500) : existing.short_description,
      data.hero_heading !== undefined ? sanitizeString(data.hero_heading, 180) : existing.hero_heading,
      data.hero_subheading !== undefined ? sanitizeString(data.hero_subheading, 400) : existing.hero_subheading,
      data.full_description !== undefined ? sanitizeString(data.full_description, 8000) : existing.full_description,
      data.image_url !== undefined ? sanitizeUrl(data.image_url) : existing.image_url,
      data.image_alt !== undefined ? sanitizeString(data.image_alt, 240) : existing.image_alt,
      data.icon_name !== undefined ? sanitizeString(data.icon_name, 40) : existing.icon_name,
      data.benefits !== undefined ? JSON.stringify(data.benefits) : existing.benefits_json,
      data.process_steps !== undefined ? JSON.stringify(data.process_steps) : existing.process_steps_json,
      data.faqs !== undefined ? JSON.stringify(data.faqs) : existing.faqs_json,
      data.vehicle_types !== undefined ? JSON.stringify(data.vehicle_types) : existing.vehicle_types_json,
      data.cta_text !== undefined ? sanitizeString(data.cta_text, 80) : existing.cta_text,
      data.seo_title !== undefined ? sanitizeString(data.seo_title, 180) : existing.seo_title,
      data.meta_description !== undefined ? sanitizeString(data.meta_description, 320) : existing.meta_description,
      data.sort_order !== undefined ? data.sort_order : existing.sort_order,
      data.is_featured !== undefined ? (data.is_featured ? 1 : 0) : existing.is_featured,
      data.is_published !== undefined ? (data.is_published ? 1 : 0) : existing.is_published,
      id
    );

    const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(id);

    logActivity({
      adminId: req.admin.id,
      action: 'SERVICE_UPDATED',
      entityType: 'service',
      entityId: id,
      details: `Updated service "${updated.name}"`,
      ipAddress: req.ip,
    });

    return res.json({ service: formatService(updated) });
  } catch (err) {
    return next(err);
  }
}

export function deleteService(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT id, name FROM services WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Service not found' });
    }

    db.prepare('DELETE FROM services WHERE id = ?').run(id);

    logActivity({
      adminId: req.admin.id,
      action: 'SERVICE_DELETED',
      entityType: 'service',
      entityId: id,
      details: `Deleted service "${existing.name}"`,
      ipAddress: req.ip,
    });

    return res.json({ message: 'Service deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
