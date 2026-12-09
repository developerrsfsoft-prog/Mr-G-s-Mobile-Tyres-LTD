import { z } from 'zod';
import { getDb } from '../database/connection.js';
import { generateBookingReference, sanitizeString } from '../utils/sanitize.js';
import { logActivity } from '../utils/activityLogger.js';
import { sendBookingNotification } from '../utils/mailer.js';

const createBookingSchema = z.object({
  customer_name: z.string().trim().min(2, 'Please enter your full name').max(120),
  customer_phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid UK phone number')
    .max(30),
  customer_email: z.string().trim().email('Please enter a valid email address').max(150),
  vehicle_make: z.string().trim().min(1, 'Vehicle make is required').max(80),
  vehicle_model: z.string().trim().min(1, 'Vehicle model is required').max(80),
  vehicle_registration: z.string().trim().min(2, 'Vehicle registration is required').max(20),
  vehicle_type: z.string().trim().min(2, 'Vehicle type is required').max(50),
  tyre_size: z.string().trim().min(3, 'Please enter your tyre size (e.g. 205/55 R16)').max(60),
  tyre_quantity: z.coerce.number().int().min(1).max(20),
  service_id: z.coerce.number().int().positive().nullable().optional(),
  service_name: z.string().trim().min(2, 'Please select a service').max(120),
  additional_info: z.string().trim().max(1500).optional().default(''),
  location_address: z.string().trim().min(4, 'Please enter your address or roadside location').max(300),
  postcode: z.string().trim().min(3, 'Please enter a valid postcode').max(16),
  access_instructions: z.string().trim().max(600).optional().default(''),
  preferred_date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Preferred date must be YYYY-MM-DD'),
  preferred_time: z.string().trim().min(2, 'Please select a preferred time').max(60),
});

const updateBookingSchema = z.object({
  status: z.enum(['Pending', 'Contacted', 'Confirmed', 'Completed', 'Cancelled']).optional(),
  internal_notes: z.string().max(2000).optional(),
  preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  preferred_time: z.string().min(2).max(60).optional(),
});

export async function createBooking(req, res, next) {
  try {
    const data = createBookingSchema.parse(req.body);
    const db = getDb();

    let resolvedServiceId = null;
    let resolvedServiceName = sanitizeString(data.service_name, 120);

    if (data.service_id) {
      const svc = db.prepare('SELECT id, name FROM services WHERE id = ?').get(data.service_id);
      if (svc) {
        resolvedServiceId = svc.id;
        resolvedServiceName = svc.name;
      }
    }

    let reference = generateBookingReference();
    while (db.prepare('SELECT id FROM bookings WHERE reference = ?').get(reference)) {
      reference = generateBookingReference();
    }

    const result = db
      .prepare(
        `INSERT INTO bookings (
          reference, customer_name, customer_phone, customer_email,
          vehicle_make, vehicle_model, vehicle_registration, vehicle_type,
          tyre_size, tyre_quantity, service_id, service_name, additional_info,
          location_address, postcode, access_instructions,
          preferred_date, preferred_time, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`
      )
      .run(
        reference,
        sanitizeString(data.customer_name, 120),
        sanitizeString(data.customer_phone, 30),
        sanitizeString(data.customer_email, 150),
        sanitizeString(data.vehicle_make, 80),
        sanitizeString(data.vehicle_model, 80),
        sanitizeString(data.vehicle_registration.toUpperCase(), 20),
        sanitizeString(data.vehicle_type, 50),
        sanitizeString(data.tyre_size.toUpperCase(), 60),
        data.tyre_quantity,
        resolvedServiceId,
        resolvedServiceName,
        sanitizeString(data.additional_info || '', 1500),
        sanitizeString(data.location_address, 300),
        sanitizeString(data.postcode.toUpperCase(), 16),
        sanitizeString(data.access_instructions || '', 600),
        data.preferred_date,
        sanitizeString(data.preferred_time, 60)
      );

    const created = db.prepare('SELECT * FROM bookings WHERE id = ?').get(result.lastInsertRowid);

    logActivity({
      action: 'BOOKING_CREATED',
      entityType: 'booking',
      entityId: created.id,
      details: `New booking request ${created.reference} for ${created.service_name} (${created.postcode})`,
      ipAddress: req.ip,
    });

    // Fire email notification if SMTP configured (non-blocking failure)
    const notification = await sendBookingNotification(created);

    return res.status(201).json({
      booking: created,
      notificationSent: notification.sent,
      message:
        'Your booking request has been received. Please note your appointment is not yet confirmed—we will contact you shortly to confirm tyre availability, pricing, and your exact fitting slot.',
    });
  } catch (err) {
    return next(err);
  }
}

export function listBookings(req, res, next) {
  try {
    const db = getDb();
    const { status, date, search } = req.query;

    const conditions = [];
    const params = [];

    if (status && status !== 'All') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (date) {
      conditions.push('preferred_date = ?');
      params.push(date);
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      conditions.push(
        `(reference LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ? OR customer_email LIKE ? OR vehicle_registration LIKE ? OR postcode LIKE ? OR service_name LIKE ?)`
      );
      params.push(term, term, term, term, term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const bookings = db
      .prepare(`SELECT * FROM bookings ${whereClause} ORDER BY created_at DESC, id DESC`)
      .all(...params);

    return res.json({ bookings });
  } catch (err) {
    return next(err);
  }
}

export function getBookingById(req, res, next) {
  try {
    const db = getDb();
    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(Number(req.params.id));
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    return res.json({ booking });
  } catch (err) {
    return next(err);
  }
}

export function updateBooking(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = updateBookingSchema.parse(req.body);
    const db = getDb();

    const existing = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const nextStatus = data.status ?? existing.status;
    const nextNotes =
      data.internal_notes !== undefined ? sanitizeString(data.internal_notes, 2000) : existing.internal_notes;
    const nextDate = data.preferred_date ?? existing.preferred_date;
    const nextTime = data.preferred_time ? sanitizeString(data.preferred_time, 60) : existing.preferred_time;

    db.prepare(
      `UPDATE bookings
       SET status = ?, internal_notes = ?, preferred_date = ?, preferred_time = ?, updated_by = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(nextStatus, nextNotes, nextDate, nextTime, req.admin.id, id);

    const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(id);

    logActivity({
      adminId: req.admin.id,
      action: 'BOOKING_UPDATED',
      entityType: 'booking',
      entityId: id,
      details: `Updated booking ${existing.reference}: status ${existing.status} -> ${nextStatus}`,
      ipAddress: req.ip,
    });

    return res.json({ booking: updated });
  } catch (err) {
    return next(err);
  }
}

export function deleteBooking(req, res, next) {
  try {
    const id = Number(req.params.id);
    const db = getDb();
    const existing = db.prepare('SELECT id, reference FROM bookings WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    db.prepare('DELETE FROM bookings WHERE id = ?').run(id);

    logActivity({
      adminId: req.admin.id,
      action: 'BOOKING_DELETED',
      entityType: 'booking',
      entityId: id,
      details: `Deleted booking ${existing.reference}`,
      ipAddress: req.ip,
    });

    return res.json({ message: 'Booking deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
