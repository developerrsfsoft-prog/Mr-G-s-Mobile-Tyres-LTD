import { z } from 'zod';
import { queryOne, execRun, safeJsonParse } from '../database/connection.js';
import { sanitizeString, sanitizeUrl } from '../utils/sanitize.js';
import { logActivity } from '../utils/activityLogger.js';

const settingsUpdateSchema = z.object({
  business_name: z.string().trim().min(2).max(160).optional(),
  legal_name: z.string().trim().min(2).max(160).optional(),
  company_number: z.string().trim().max(40).optional(),
  tagline: z.string().trim().max(240).optional(),
  short_description: z.string().trim().max(1200).optional(),
  logo_url: z.string().trim().max(500000).optional(),
  phone: z.string().trim().max(40).optional(),
  phone_display: z.string().trim().max(40).optional(),
  email: z.string().trim().max(150).optional(),
  whatsapp: z.string().trim().max(40).optional(),
  address_line1: z.string().trim().max(160).optional(),
  address_line2: z.string().trim().max(160).optional(),
  city: z.string().trim().max(100).optional(),
  county: z.string().trim().max(100).optional(),
  postcode: z.string().trim().max(20).optional(),
  country: z.string().trim().max(80).optional(),
  show_map: z.union([z.boolean(), z.number()]).optional(),
  map_embed_query: z.string().trim().max(300).optional(),
  facebook_url: z.string().trim().max(400).optional(),
  instagram_url: z.string().trim().max(400).optional(),
  google_business_url: z.string().trim().max(400).optional(),
  service_areas_summary: z.string().trim().max(1200).optional(),
  emergency_callout_available: z.union([z.boolean(), z.number()]).optional(),
  opening_hours: z.record(z.any()).optional(),
  payment_methods_note: z.string().trim().max(1000).optional(),
  website_settings: z.record(z.any()).optional(),
  pending_confirmations: z.array(z.string().trim().max(300)).optional(),
});

function formatSettings(row) {
  if (!row) return null;
  return {
    id: row.id,
    business_name: row.business_name,
    legal_name: row.legal_name,
    company_number: row.company_number,
    tagline: row.tagline,
    short_description: row.short_description,
    logo_url: row.logo_url,
    phone: row.phone,
    phone_display: row.phone_display,
    email: row.email,
    whatsapp: row.whatsapp,
    address_line1: row.address_line1,
    address_line2: row.address_line2,
    city: row.city,
    county: row.county,
    postcode: row.postcode,
    country: row.country,
    show_map: Boolean(row.show_map),
    map_embed_query: row.map_embed_query,
    facebook_url: row.facebook_url,
    instagram_url: row.instagram_url,
    google_business_url: row.google_business_url,
    service_areas_summary: row.service_areas_summary,
    emergency_callout_available: Boolean(row.emergency_callout_available),
    opening_hours: safeJsonParse(row.opening_hours_json, {}),
    payment_methods_note: row.payment_methods_note,
    website_settings: safeJsonParse(row.website_settings_json, {}),
    pending_confirmations: safeJsonParse(row.pending_confirmations_json, []),
    updated_at: row.updated_at,
  };
}

export async function getBusinessSettings(_req, res, next) {
  try {
    const row = await queryOne('SELECT * FROM business_settings WHERE id = 1');
    return res.json({ settings: formatSettings(row) });
  } catch (err) {
    return next(err);
  }
}

export async function updateBusinessSettings(req, res, next) {
  try {
    const data = settingsUpdateSchema.parse(req.body);
    const existing = await queryOne('SELECT * FROM business_settings WHERE id = 1');
    if (!existing) {
      return res.status(404).json({ error: 'Business settings record not found' });
    }

    await execRun(
      `UPDATE business_settings SET
        business_name = ?, legal_name = ?, company_number = ?, tagline = ?, short_description = ?,
        logo_url = ?, phone = ?, phone_display = ?, email = ?, whatsapp = ?,
        address_line1 = ?, address_line2 = ?, city = ?, county = ?, postcode = ?, country = ?,
        show_map = ?, map_embed_query = ?, facebook_url = ?, instagram_url = ?, google_business_url = ?,
        service_areas_summary = ?, emergency_callout_available = ?,
        opening_hours_json = ?, payment_methods_note = ?, website_settings_json = ?,
        pending_confirmations_json = ?, updated_by = ?, updated_at = datetime('now')
       WHERE id = 1`,
      [
        data.business_name !== undefined ? sanitizeString(data.business_name, 160) : existing.business_name,
        data.legal_name !== undefined ? sanitizeString(data.legal_name, 160) : existing.legal_name,
        data.company_number !== undefined ? sanitizeString(data.company_number, 40) : existing.company_number,
        data.tagline !== undefined ? sanitizeString(data.tagline, 240) : existing.tagline,
        data.short_description !== undefined ? sanitizeString(data.short_description, 1200) : existing.short_description,
        data.logo_url !== undefined ? sanitizeUrl(data.logo_url) : existing.logo_url,
        data.phone !== undefined ? sanitizeString(data.phone, 40) : existing.phone,
        data.phone_display !== undefined ? sanitizeString(data.phone_display, 40) : existing.phone_display,
        data.email !== undefined ? sanitizeString(data.email, 150) : existing.email,
        data.whatsapp !== undefined ? sanitizeString(data.whatsapp, 40) : existing.whatsapp,
        data.address_line1 !== undefined ? sanitizeString(data.address_line1, 160) : existing.address_line1,
        data.address_line2 !== undefined ? sanitizeString(data.address_line2, 160) : existing.address_line2,
        data.city !== undefined ? sanitizeString(data.city, 100) : existing.city,
        data.county !== undefined ? sanitizeString(data.county, 100) : existing.county,
        data.postcode !== undefined ? sanitizeString(data.postcode, 20) : existing.postcode,
        data.country !== undefined ? sanitizeString(data.country, 80) : existing.country,
        data.show_map !== undefined ? (data.show_map ? 1 : 0) : existing.show_map,
        data.map_embed_query !== undefined ? sanitizeString(data.map_embed_query, 300) : existing.map_embed_query,
        data.facebook_url !== undefined ? sanitizeUrl(data.facebook_url) : existing.facebook_url,
        data.instagram_url !== undefined ? sanitizeUrl(data.instagram_url) : existing.instagram_url,
        data.google_business_url !== undefined ? sanitizeUrl(data.google_business_url) : existing.google_business_url,
        data.service_areas_summary !== undefined
          ? sanitizeString(data.service_areas_summary, 1200)
          : existing.service_areas_summary,
        data.emergency_callout_available !== undefined
          ? data.emergency_callout_available
            ? 1
            : 0
          : existing.emergency_callout_available,
        data.opening_hours !== undefined ? JSON.stringify(data.opening_hours) : existing.opening_hours_json,
        data.payment_methods_note !== undefined
          ? sanitizeString(data.payment_methods_note, 1000)
          : existing.payment_methods_note,
        data.website_settings !== undefined ? JSON.stringify(data.website_settings) : existing.website_settings_json,
        data.pending_confirmations !== undefined
          ? JSON.stringify(data.pending_confirmations)
          : existing.pending_confirmations_json,
        req.admin.id,
      ]
    );

    const updated = await queryOne('SELECT * FROM business_settings WHERE id = 1');
    await logActivity({
      adminId: req.admin.id,
      action: 'SETTINGS_UPDATED',
      entityType: 'business_settings',
      entityId: '1',
      details: 'Updated business / website settings',
      ipAddress: req.ip,
    });

    return res.json({ settings: formatSettings(updated) });
  } catch (err) {
    return next(err);
  }
}
