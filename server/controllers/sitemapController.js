import { getDb } from '../database/connection.js';
import { env } from '../config/env.js';

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function serveSitemap(_req, res, next) {
  try {
    const db = getDb();
    const seo = db.prepare('SELECT canonical_base_url FROM seo_settings WHERE id = 1').get();
    const baseUrl = (seo?.canonical_base_url || env.siteUrl).replace(/\/+$/, '');

    const pageRouteMap = {
      home: '/',
      about: '/about',
      services: '/services',
      areas: '/areas',
      booking: '/book',
      contact: '/contact',
      faqs: '/faqs',
      gallery: '/gallery',
      'privacy-policy': '/privacy-policy',
      'cookie-policy': '/cookie-policy',
      'terms-and-conditions': '/terms-and-conditions',
    };

    const pages = db
      .prepare('SELECT slug, updated_at FROM pages WHERE is_published = 1')
      .all();
    const services = db
      .prepare('SELECT slug, updated_at FROM services WHERE is_published = 1 ORDER BY sort_order ASC')
      .all();
    const locations = db
      .prepare('SELECT slug, updated_at FROM locations WHERE is_published = 1 ORDER BY sort_order ASC')
      .all();

    const urls = [];

    for (const p of pages) {
      const route = pageRouteMap[p.slug];
      if (!route) continue;
      urls.push({
        loc: `${baseUrl}${route === '/' ? '' : route}`,
        lastmod: p.updated_at ? p.updated_at.slice(0, 10) : undefined,
        priority: route === '/' ? '1.0' : '0.8',
        changefreq: route === '/' ? 'weekly' : 'monthly',
      });
    }

    for (const s of services) {
      urls.push({
        loc: `${baseUrl}/services/${s.slug}`,
        lastmod: s.updated_at ? s.updated_at.slice(0, 10) : undefined,
        priority: '0.85',
        changefreq: 'monthly',
      });
    }

    for (const l of locations) {
      urls.push({
        loc: `${baseUrl}/areas/${l.slug}`,
        lastmod: l.updated_at ? l.updated_at.slice(0, 10) : undefined,
        priority: '0.85',
        changefreq: 'monthly',
      });
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${
            u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''
          }\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      ),
      '</urlset>',
    ].join('\n');

    res.type('application/xml').send(xml);
  } catch (err) {
    return next(err);
  }
}

export function serveRobots(_req, res, next) {
  try {
    const db = getDb();
    const seo = db.prepare('SELECT robots_txt, canonical_base_url FROM seo_settings WHERE id = 1').get();
    const baseUrl = (seo?.canonical_base_url || env.siteUrl).replace(/\/+$/, '');
    const content =
      seo?.robots_txt ||
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`;
    res.type('text/plain').send(content);
  } catch (err) {
    return next(err);
  }
}
