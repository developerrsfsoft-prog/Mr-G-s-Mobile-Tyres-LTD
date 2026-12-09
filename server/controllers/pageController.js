import { z } from 'zod';
import { getDb, safeJsonParse } from '../database/connection.js';
import { sanitizeSlug, sanitizeString, sanitizeUrl } from '../utils/sanitize.js';
import { logActivity } from '../utils/activityLogger.js';

const pageSchema = z.object({
  slug: z.string().trim().min(2).max(120).optional(),
  title: z.string().trim().min(2).max(120),
  hero_heading: z.string().trim().min(2).max(200),
  hero_subheading: z.string().trim().max(500).optional().default(''),
  hero_image: z.string().trim().max(400).optional().default(''),
  hero_image_alt: z.string().trim().max(240).optional().default(''),
  cta_text: z.string().trim().max(80).optional().default(''),
  cta_link: z.string().trim().max(240).optional().default('/book'),
  content: z.record(z.any()).optional(),
  seo_title: z.string().trim().max(180).optional().default(''),
  meta_description: z.string().trim().max(320).optional().default(''),
  is_published: z.union([z.boolean(), z.number()]).optional().default(true),
});

function formatPage(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    hero_heading: row.hero_heading,
    hero_subheading: row.hero_subheading,
    hero_image: row.hero_image,
    hero_image_alt: row.hero_image_alt,
    cta_text: row.cta_text,
    cta_link: row.cta_link,
    content: safeJsonParse(row.content_json, {}),
    seo_title: row.seo_title,
    meta_description: row.meta_description,
    is_published: Boolean(row.is_published),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function listPages(req, res, next) {
  try {
    const db = getDb();
    const includeAll = req.query.all === 'true' && Boolean(req.admin);
    const rows = includeAll
      ? db.prepare('SELECT * FROM pages ORDER BY id ASC').all()
      : db.prepare('SELECT * FROM pages WHERE is_published = 1 ORDER BY id ASC').all();
    return res.json({ pages: rows.map(formatPage) });
  } catch (err) {
    return next(err);
  }
}

export function getPageBySlug(req, res, next) {
  try {
    const db = getDb();
    const { slug } = req.params;
    const isNumeric = /^\d+$/.test(slug);
    const row = isNumeric
      ? db.prepare('SELECT * FROM pages WHERE id = ?').get(Number(slug))
      : db.prepare('SELECT * FROM pages WHERE slug = ?').get(slug);

    if (!row || (!row.is_published && !req.admin)) {
      return res.status(404).json({ error: 'Page not found' });
    }
    return res.json({ page: formatPage(row) });
  } catch (err) {
    return next(err);
  }
}

export function createPage(req, res, next) {
  try {
    const data = pageSchema.parse(req.body);
    const slug = sanitizeSlug(data.slug || data.title);
    if (!slug) {
      return res.status(400).json({ error: 'Valid slug is required' });
    }

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO pages (
          slug, title, hero_heading, hero_subheading, hero_image, hero_image_alt,
          cta_text, cta_link, content_json, seo_title, meta_description, is_published, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        sanitizeString(data.title, 120),
        sanitizeString(data.hero_heading, 200),
        sanitizeString(data.hero_subheading, 500),
        sanitizeUrl(data.hero_image),
        sanitizeString(data.hero_image_alt, 240),
        sanitizeString(data.cta_text, 80),
        sanitizeString(data.cta_link, 240),
        JSON.stringify(data.content || {}),
        sanitizeString(data.seo_title, 180),
        sanitizeString(data.meta_description, 320),
        data.is_published ? 1 : 0,
        req.admin.id
      );

    const created = db.prepare('SELECT * FROM pages WHERE id = ?').get(result.lastInsertRowid);

    logActivity({
      adminId: req.admin.id,
      action: 'PAGE_CREATED',
      entityType: 'page',
      entityId: created.id,
      details: `Created page "${created.title}" (${created.slug})`,
      ipAddress: req.ip,
    });

    return res.status(201).json({ page: formatPage(created) });
  } catch (err) {
    return next(err);
  }
}

export function updatePage(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT * FROM pages WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Page not found' });
    }

    const data = pageSchema.partial().parse(req.body);

    db.prepare(
      `UPDATE pages SET
        title = ?, hero_heading = ?, hero_subheading = ?, hero_image = ?, hero_image_alt = ?,
        cta_text = ?, cta_link = ?, content_json = ?, seo_title = ?, meta_description = ?,
        is_published = ?, updated_by = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      data.title !== undefined ? sanitizeString(data.title, 120) : existing.title,
      data.hero_heading !== undefined ? sanitizeString(data.hero_heading, 200) : existing.hero_heading,
      data.hero_subheading !== undefined ? sanitizeString(data.hero_subheading, 500) : existing.hero_subheading,
      data.hero_image !== undefined ? sanitizeUrl(data.hero_image) : existing.hero_image,
      data.hero_image_alt !== undefined ? sanitizeString(data.hero_image_alt, 240) : existing.hero_image_alt,
      data.cta_text !== undefined ? sanitizeString(data.cta_text, 80) : existing.cta_text,
      data.cta_link !== undefined ? sanitizeString(data.cta_link, 240) : existing.cta_link,
      data.content !== undefined ? JSON.stringify(data.content) : existing.content_json,
      data.seo_title !== undefined ? sanitizeString(data.seo_title, 180) : existing.seo_title,
      data.meta_description !== undefined ? sanitizeString(data.meta_description, 320) : existing.meta_description,
      data.is_published !== undefined ? (data.is_published ? 1 : 0) : existing.is_published,
      req.admin.id,
      id
    );

    const updated = db.prepare('SELECT * FROM pages WHERE id = ?').get(id);

    logActivity({
      adminId: req.admin.id,
      action: 'PAGE_UPDATED',
      entityType: 'page',
      entityId: id,
      details: `Updated page "${updated.title}" (${updated.slug})`,
      ipAddress: req.ip,
    });

    return res.json({ page: formatPage(updated) });
  } catch (err) {
    return next(err);
  }
}
