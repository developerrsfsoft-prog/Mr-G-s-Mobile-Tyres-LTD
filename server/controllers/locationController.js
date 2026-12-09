import { z } from 'zod';
import { getDb, safeJsonParse } from '../database/connection.js';
import { sanitizeSlug, sanitizeString, sanitizeUrl } from '../utils/sanitize.js';
import { logActivity } from '../utils/activityLogger.js';

const locationSchema = z.object({
  slug: z.string().trim().min(2).max(120).optional(),
  name: z.string().trim().min(2, 'Location name is required').max(120),
  region: z.string().trim().min(2, 'Region is required').max(120),
  postcode_prefix: z.string().trim().max(40).optional().default(''),
  short_description: z.string().trim().min(10).max(500),
  hero_heading: z.string().trim().min(3).max(180),
  hero_subheading: z.string().trim().max(400).optional().default(''),
  content: z.string().trim().min(15).max(8000),
  coverage_details: z.string().trim().max(1000).optional().default(''),
  roads_covered: z.string().trim().max(600).optional().default(''),
  image_url: z.string().trim().max(400).optional().default(''),
  image_alt: z.string().trim().max(240).optional().default(''),
  faqs: z
    .array(
      z.object({
        question: z.string().trim().min(1).max(300),
        answer: z.string().trim().min(1).max(1500),
      })
    )
    .optional()
    .default([]),
  is_primary_base: z.union([z.boolean(), z.number()]).optional().default(false),
  seo_title: z.string().trim().max(180).optional().default(''),
  meta_description: z.string().trim().max(320).optional().default(''),
  sort_order: z.coerce.number().int().min(0).max(999).optional().default(0),
  is_published: z.union([z.boolean(), z.number()]).optional().default(true),
});

function formatLocation(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    region: row.region,
    postcode_prefix: row.postcode_prefix,
    short_description: row.short_description,
    hero_heading: row.hero_heading,
    hero_subheading: row.hero_subheading,
    content: row.content,
    coverage_details: row.coverage_details,
    roads_covered: row.roads_covered,
    image_url: row.image_url,
    image_alt: row.image_alt,
    faqs: safeJsonParse(row.faqs_json, []),
    is_primary_base: Boolean(row.is_primary_base),
    seo_title: row.seo_title,
    meta_description: row.meta_description,
    sort_order: row.sort_order,
    is_published: Boolean(row.is_published),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function listLocations(req, res, next) {
  try {
    const db = getDb();
    const includeAll = req.query.all === 'true' && Boolean(req.admin);
    const rows = includeAll
      ? db.prepare('SELECT * FROM locations ORDER BY sort_order ASC, id ASC').all()
      : db.prepare('SELECT * FROM locations WHERE is_published = 1 ORDER BY sort_order ASC, id ASC').all();

    return res.json({ locations: rows.map(formatLocation) });
  } catch (err) {
    return next(err);
  }
}

export function getLocationBySlug(req, res, next) {
  try {
    const db = getDb();
    const { slug } = req.params;
    const isNumeric = /^\d+$/.test(slug);
    const row = isNumeric
      ? db.prepare('SELECT * FROM locations WHERE id = ?').get(Number(slug))
      : db.prepare('SELECT * FROM locations WHERE slug = ?').get(slug);

    if (!row || (!row.is_published && !req.admin)) {
      return res.status(404).json({ error: 'Location not found' });
    }

    return res.json({ location: formatLocation(row) });
  } catch (err) {
    return next(err);
  }
}

export function createLocation(req, res, next) {
  try {
    const data = locationSchema.parse(req.body);
    const slug = sanitizeSlug(data.slug || data.name);
    if (!slug) {
      return res.status(400).json({ error: 'Valid slug could not be generated from name' });
    }

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO locations (
          slug, name, region, postcode_prefix, short_description, hero_heading, hero_subheading,
          content, coverage_details, roads_covered, image_url, image_alt, faqs_json,
          is_primary_base, seo_title, meta_description, sort_order, is_published, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        sanitizeString(data.name, 120),
        sanitizeString(data.region, 120),
        sanitizeString(data.postcode_prefix, 40),
        sanitizeString(data.short_description, 500),
        sanitizeString(data.hero_heading, 180),
        sanitizeString(data.hero_subheading, 400),
        sanitizeString(data.content, 8000),
        sanitizeString(data.coverage_details, 1000),
        sanitizeString(data.roads_covered, 600),
        sanitizeUrl(data.image_url),
        sanitizeString(data.image_alt, 240),
        JSON.stringify(data.faqs),
        data.is_primary_base ? 1 : 0,
        sanitizeString(data.seo_title, 180),
        sanitizeString(data.meta_description, 320),
        data.sort_order,
        data.is_published ? 1 : 0,
        req.admin.id
      );

    const created = db.prepare('SELECT * FROM locations WHERE id = ?').get(result.lastInsertRowid);

    logActivity({
      adminId: req.admin.id,
      action: 'LOCATION_CREATED',
      entityType: 'location',
      entityId: created.id,
      details: `Created location "${created.name}" (/areas/${created.slug})`,
      ipAddress: req.ip,
    });

    return res.status(201).json({ location: formatLocation(created) });
  } catch (err) {
    return next(err);
  }
}

export function updateLocation(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM locations WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Location not found' });
    }

    const data = locationSchema.partial().parse(req.body);
    const nextSlug = data.slug ? sanitizeSlug(data.slug) : existing.slug;

    db.prepare(
      `UPDATE locations SET
        slug = ?, name = ?, region = ?, postcode_prefix = ?, short_description = ?,
        hero_heading = ?, hero_subheading = ?, content = ?, coverage_details = ?, roads_covered = ?,
        image_url = ?, image_alt = ?, faqs_json = ?, is_primary_base = ?,
        seo_title = ?, meta_description = ?, sort_order = ?, is_published = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      nextSlug || existing.slug,
      data.name !== undefined ? sanitizeString(data.name, 120) : existing.name,
      data.region !== undefined ? sanitizeString(data.region, 120) : existing.region,
      data.postcode_prefix !== undefined ? sanitizeString(data.postcode_prefix, 40) : existing.postcode_prefix,
      data.short_description !== undefined ? sanitizeString(data.short_description, 500) : existing.short_description,
      data.hero_heading !== undefined ? sanitizeString(data.hero_heading, 180) : existing.hero_heading,
      data.hero_subheading !== undefined ? sanitizeString(data.hero_subheading, 400) : existing.hero_subheading,
      data.content !== undefined ? sanitizeString(data.content, 8000) : existing.content,
      data.coverage_details !== undefined ? sanitizeString(data.coverage_details, 1000) : existing.coverage_details,
      data.roads_covered !== undefined ? sanitizeString(data.roads_covered, 600) : existing.roads_covered,
      data.image_url !== undefined ? sanitizeUrl(data.image_url) : existing.image_url,
      data.image_alt !== undefined ? sanitizeString(data.image_alt, 240) : existing.image_alt,
      data.faqs !== undefined ? JSON.stringify(data.faqs) : existing.faqs_json,
      data.is_primary_base !== undefined ? (data.is_primary_base ? 1 : 0) : existing.is_primary_base,
      data.seo_title !== undefined ? sanitizeString(data.seo_title, 180) : existing.seo_title,
      data.meta_description !== undefined ? sanitizeString(data.meta_description, 320) : existing.meta_description,
      data.sort_order !== undefined ? data.sort_order : existing.sort_order,
      data.is_published !== undefined ? (data.is_published ? 1 : 0) : existing.is_published,
      id
    );

    const updated = db.prepare('SELECT * FROM locations WHERE id = ?').get(id);

    logActivity({
      adminId: req.admin.id,
      action: 'LOCATION_UPDATED',
      entityType: 'location',
      entityId: id,
      details: `Updated location "${updated.name}"`,
      ipAddress: req.ip,
    });

    return res.json({ location: formatLocation(updated) });
  } catch (err) {
    return next(err);
  }
}

export function deleteLocation(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT id, name FROM locations WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Location not found' });
    }

    db.prepare('DELETE FROM locations WHERE id = ?').run(id);

    logActivity({
      adminId: req.admin.id,
      action: 'LOCATION_DELETED',
      entityType: 'location',
      entityId: id,
      details: `Deleted location "${existing.name}"`,
      ipAddress: req.ip,
    });

    return res.json({ message: 'Location deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
