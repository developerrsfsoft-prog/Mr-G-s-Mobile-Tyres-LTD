import { queryAll, queryOne } from '../database/connection.js';
import { createDatabaseBackup, listDatabaseBackups } from '../database/backup.js';
import { logActivity } from '../utils/activityLogger.js';

export async function getDashboardOverview(_req, res, next) {
  try {
    const bookingStats =
      (await queryOne(
        `SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending,
          SUM(CASE WHEN status = 'Contacted' THEN 1 ELSE 0 END) AS contacted,
          SUM(CASE WHEN status = 'Confirmed' THEN 1 ELSE 0 END) AS confirmed,
          SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed,
          SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled
         FROM bookings`
      )) || {};

    const [
      servicesRow,
      totalServicesRow,
      locationsRow,
      galleryRow,
      testimonialsRow,
      faqsRow,
      newEnqRow,
      totalEnqRow,
      recentBookings,
      recentEnquiries,
      recentActivity,
    ] = await Promise.all([
      queryOne('SELECT COUNT(*) as c FROM services WHERE is_published = 1'),
      queryOne('SELECT COUNT(*) as c FROM services'),
      queryOne('SELECT COUNT(*) as c FROM locations WHERE is_published = 1'),
      queryOne('SELECT COUNT(*) as c FROM gallery_images'),
      queryOne('SELECT COUNT(*) as c FROM testimonials'),
      queryOne('SELECT COUNT(*) as c FROM faqs'),
      queryOne("SELECT COUNT(*) as c FROM enquiries WHERE status = 'New'"),
      queryOne('SELECT COUNT(*) as c FROM enquiries'),
      queryAll('SELECT * FROM bookings ORDER BY created_at DESC, id DESC LIMIT 6'),
      queryAll('SELECT * FROM enquiries ORDER BY created_at DESC, id DESC LIMIT 6'),
      queryAll(
        `SELECT al.*, a.name AS admin_name
         FROM activity_logs al
         LEFT JOIN admins a ON al.admin_id = a.id
         ORDER BY al.created_at DESC, al.id DESC
         LIMIT 12`
      ),
    ]);

    return res.json({
      stats: {
        total: Number(bookingStats.total || 0),
        pending: Number(bookingStats.pending || 0),
        contacted: Number(bookingStats.contacted || 0),
        confirmed: Number(bookingStats.confirmed || 0),
        completed: Number(bookingStats.completed || 0),
        cancelled: Number(bookingStats.cancelled || 0),
      },
      contentCounts: {
        services: Number(servicesRow?.c || 0),
        totalServices: Number(totalServicesRow?.c || 0),
        locations: Number(locationsRow?.c || 0),
        galleryImages: Number(galleryRow?.c || 0),
        testimonials: Number(testimonialsRow?.c || 0),
        faqs: Number(faqsRow?.c || 0),
        newEnquiries: Number(newEnqRow?.c || 0),
        totalEnquiries: Number(totalEnqRow?.c || 0),
      },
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
    await logActivity({
      adminId: req.admin.id,
      action: 'DATABASE_BACKUP',
      entityType: 'system',
      entityId: backup.filename,
      details: `Created database backup (${backup.sizeBytes} bytes)`,
      ipAddress: req.ip,
    });
    return res.status(201).json({ backup });
  } catch (err) {
    return next(err);
  }
}
