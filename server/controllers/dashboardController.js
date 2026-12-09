import { getDb } from '../database/connection.js';
import { createDatabaseBackup, listDatabaseBackups } from '../database/backup.js';
import { logActivity } from '../utils/activityLogger.js';

export function getDashboardOverview(_req, res, next) {
  try {
    const db = getDb();

    const bookingStats = db
      .prepare(
        `SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending,
          SUM(CASE WHEN status = 'Contacted' THEN 1 ELSE 0 END) AS contacted,
          SUM(CASE WHEN status = 'Confirmed' THEN 1 ELSE 0 END) AS confirmed,
          SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed,
          SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled
         FROM bookings`
      )
      .get();

    const contentCounts = {
      services: db.prepare('SELECT COUNT(*) as c FROM services WHERE is_published = 1').get().c,
      totalServices: db.prepare('SELECT COUNT(*) as c FROM services').get().c,
      locations: db.prepare('SELECT COUNT(*) as c FROM locations WHERE is_published = 1').get().c,
      galleryImages: db.prepare('SELECT COUNT(*) as c FROM gallery_images').get().c,
      testimonials: db.prepare('SELECT COUNT(*) as c FROM testimonials').get().c,
      faqs: db.prepare('SELECT COUNT(*) as c FROM faqs').get().c,
      newEnquiries: db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'New'").get().c,
      totalEnquiries: db.prepare('SELECT COUNT(*) as c FROM enquiries').get().c,
    };

    const recentBookings = db
      .prepare('SELECT * FROM bookings ORDER BY created_at DESC, id DESC LIMIT 6')
      .all();

    const recentEnquiries = db
      .prepare('SELECT * FROM enquiries ORDER BY created_at DESC, id DESC LIMIT 6')
      .all();

    const recentActivity = db
      .prepare(
        `SELECT al.*, a.name AS admin_name
         FROM activity_logs al
         LEFT JOIN admins a ON al.admin_id = a.id
         ORDER BY al.created_at DESC, al.id DESC
         LIMIT 12`
      )
      .all();

    return res.json({
      stats: {
        total: bookingStats.total || 0,
        pending: bookingStats.pending || 0,
        contacted: bookingStats.contacted || 0,
        confirmed: bookingStats.confirmed || 0,
        completed: bookingStats.completed || 0,
        cancelled: bookingStats.cancelled || 0,
      },
      contentCounts,
      recentBookings,
      recentEnquiries,
      recentActivity,
    });
  } catch (err) {
    return next(err);
  }
}

export function getBackups(_req, res, next) {
  try {
    return res.json({ backups: listDatabaseBackups() });
  } catch (err) {
    return next(err);
  }
}

export async function triggerBackup(req, res, next) {
  try {
    const backup = await createDatabaseBackup();
    logActivity({
      adminId: req.admin.id,
      action: 'DATABASE_BACKUP',
      entityType: 'system',
      entityId: backup.filename,
      details: `Created SQLite backup (${backup.sizeBytes} bytes)`,
      ipAddress: req.ip,
    });
    return res.status(201).json({ backup });
  } catch (err) {
    return next(err);
  }
}
