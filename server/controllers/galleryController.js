import { z } from 'zod';
import { queryAll, queryOne, execRun } from '../database/connection.js';
import { sanitizeString, sanitizeUrl } from '../utils/sanitize.js';
import { deleteUploadedFileIfLocal } from '../middleware/upload.js';
import { logActivity } from '../utils/activityLogger.js';

const gallerySchema = z.object({
  title: z.string().trim().min(2).max(140),
  caption: z.string().trim().max(500).optional().default(''),
  alt_text: z.string().trim().min(2).max(240),
  category: z.string().trim().max(80).optional().default('Mobile Fitting'),
  image_url: z.string().trim().min(1).max(500000),
  is_published: z.union([z.boolean(), z.number()]).optional().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).optional().default(0),
});

function formatGalleryImage(row) {
  return {
    ...row,
    is_published: Boolean(row.is_published),
  };
}

export async function listGalleryImages(req, res, next) {
  try {
    const includeAll = req.query.all === 'true' && Boolean(req.admin);
    const rows = includeAll
      ? await queryAll('SELECT * FROM gallery_images ORDER BY sort_order ASC, id DESC')
      : await queryAll('SELECT * FROM gallery_images WHERE is_published = 1 ORDER BY sort_order ASC, id DESC');

    return res.json({ images: rows.map(formatGalleryImage) });
  } catch (err) {
    return next(err);
  }
}

export async function createGalleryImage(req, res, next) {
  try {
    const data = gallerySchema.parse(req.body);
    const result = await execRun(
      `INSERT INTO gallery_images (title, caption, alt_text, category, image_url, is_published, sort_order, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sanitizeString(data.title, 140),
        sanitizeString(data.caption, 500),
        sanitizeString(data.alt_text, 240),
        sanitizeString(data.category, 80),
        sanitizeUrl(data.image_url),
        data.is_published ? 1 : 0,
        data.sort_order,
        req.admin.id,
      ]
    );

    const created = await queryOne('SELECT * FROM gallery_images WHERE id = ?', [result.lastInsertRowid]);
    await logActivity({
      adminId: req.admin.id,
      action: 'GALLERY_IMAGE_CREATED',
      entityType: 'gallery_image',
      entityId: created.id,
      details: `Added gallery image "${created.title}"`,
      ipAddress: req.ip,
    });
    return res.status(201).json({ image: formatGalleryImage(created) });
  } catch (err) {
    return next(err);
  }
}

export async function updateGalleryImage(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT * FROM gallery_images WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Gallery image not found' });
    }

    const data = gallerySchema.partial().parse(req.body);
    const nextUrl = data.image_url !== undefined ? sanitizeUrl(data.image_url) : existing.image_url;

    if (data.image_url && nextUrl !== existing.image_url) {
      deleteUploadedFileIfLocal(existing.image_url);
    }

    await execRun(
      `UPDATE gallery_images SET
        title = ?, caption = ?, alt_text = ?, category = ?, image_url = ?,
        is_published = ?, sort_order = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        data.title !== undefined ? sanitizeString(data.title, 140) : existing.title,
        data.caption !== undefined ? sanitizeString(data.caption, 500) : existing.caption,
        data.alt_text !== undefined ? sanitizeString(data.alt_text, 240) : existing.alt_text,
        data.category !== undefined ? sanitizeString(data.category, 80) : existing.category,
        nextUrl,
        data.is_published !== undefined ? (data.is_published ? 1 : 0) : existing.is_published,
        data.sort_order !== undefined ? data.sort_order : existing.sort_order,
        id,
      ]
    );

    const updated = await queryOne('SELECT * FROM gallery_images WHERE id = ?', [id]);
    await logActivity({
      adminId: req.admin.id,
      action: 'GALLERY_IMAGE_UPDATED',
      entityType: 'gallery_image',
      entityId: id,
      details: `Updated gallery image "${updated.title}"`,
      ipAddress: req.ip,
    });
    return res.json({ image: formatGalleryImage(updated) });
  } catch (err) {
    return next(err);
  }
}

export async function deleteGalleryImage(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await queryOne('SELECT * FROM gallery_images WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Gallery image not found' });
    }

    await execRun('DELETE FROM gallery_images WHERE id = ?', [id]);
    deleteUploadedFileIfLocal(existing.image_url);

    await logActivity({
      adminId: req.admin.id,
      action: 'GALLERY_IMAGE_DELETED',
      entityType: 'gallery_image',
      entityId: id,
      details: `Deleted gallery image "${existing.title}"`,
      ipAddress: req.ip,
    });
    return res.json({ message: 'Gallery image deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
