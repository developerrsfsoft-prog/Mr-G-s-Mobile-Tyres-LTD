import { z } from 'zod';
import { queryOne, execRun } from '../database/connection.js';
import { sanitizeString, sanitizeUrl } from '../utils/sanitize.js';
import { logActivity } from '../utils/activityLogger.js';

const seoUpdateSchema = z.object({
  site_name: z.string().trim().min(2).max(160).optional(),
  title_template: z.string().trim().min(2).max(160).optional(),
  default_title: z.string().trim().min(2).max(200).optional(),
  default_description: z.string().trim().min(10).max(360).optional(),
  default_og_image: z.string().trim().max(500000).optional(),
  canonical_base_url: z.string().trim().min(5).max(300).optional(),
  robots_txt: z.string().trim().max(3000).optional(),
  local_business_type: z.string().trim().max(80).optional(),
  price_range: z.string().trim().max(40).optional(),
  geo_lat: z.string().trim().max(40).optional(),
  geo_lng: z.string().trim().max(40).optional(),
});

export async function getSeoSettings(_req, res, next) {
  try {
    const seo = await queryOne('SELECT * FROM seo_settings WHERE id = 1');
    return res.json({ seo });
  } catch (err) {
    return next(err);
  }
}

export async function updateSeoSettings(req, res, next) {
  try {
    const data = seoUpdateSchema.parse(req.body);
    const existing = await queryOne('SELECT * FROM seo_settings WHERE id = 1');
    if (!existing) {
      return res.status(404).json({ error: 'SEO settings not found' });
    }

    await execRun(
      `UPDATE seo_settings SET
        site_name = ?, title_template = ?, default_title = ?, default_description = ?,
        default_og_image = ?, canonical_base_url = ?, robots_txt = ?,
        local_business_type = ?, price_range = ?, geo_lat = ?, geo_lng = ?,
        updated_by = ?, updated_at = datetime('now')
       WHERE id = 1`,
      [
        data.site_name !== undefined ? sanitizeString(data.site_name, 160) : existing.site_name,
        data.title_template !== undefined ? sanitizeString(data.title_template, 160) : existing.title_template,
        data.default_title !== undefined ? sanitizeString(data.default_title, 200) : existing.default_title,
        data.default_description !== undefined ? sanitizeString(data.default_description, 360) : existing.default_description,
        data.default_og_image !== undefined ? sanitizeUrl(data.default_og_image) : existing.default_og_image,
        data.canonical_base_url !== undefined
          ? sanitizeUrl(data.canonical_base_url).replace(/\/+$/, '') || existing.canonical_base_url
          : existing.canonical_base_url,
        data.robots_txt !== undefined ? sanitizeString(data.robots_txt, 3000) : existing.robots_txt,
        data.local_business_type !== undefined
          ? sanitizeString(data.local_business_type, 80)
          : existing.local_business_type,
        data.price_range !== undefined ? sanitizeString(data.price_range, 40) : existing.price_range,
        data.geo_lat !== undefined ? sanitizeString(data.geo_lat, 40) : existing.geo_lat,
        data.geo_lng !== undefined ? sanitizeString(data.geo_lng, 40) : existing.geo_lng,
        req.admin.id,
      ]
    );

    const updated = await queryOne('SELECT * FROM seo_settings WHERE id = 1');
    await logActivity({
      adminId: req.admin.id,
      action: 'SEO_UPDATED',
      entityType: 'seo_settings',
      entityId: '1',
      details: 'Updated global SEO settings',
      ipAddress: req.ip,
    });

    return res.json({ seo: updated });
  } catch (err) {
    return next(err);
  }
}
