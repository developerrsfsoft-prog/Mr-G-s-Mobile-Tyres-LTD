import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
}

export async function sendBookingNotification(booking) {
  const transport = getTransporter();
  if (!transport) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  try {
    await transport.sendMail({
      from: env.smtp.from,
      to: env.smtp.bookingNotifyEmail,
      subject: `New Mobile Tyre Booking Request — ${booking.reference} (${booking.service_name})`,
      text: [
        `New booking request received on the Mr G's Mobile Tyres LTD website.`,
        ``,
        `Reference: ${booking.reference}`,
        `Status: ${booking.status} (Requires confirmation of availability)`,
        ``,
        `Customer: ${booking.customer_name}`,
        `Phone: ${booking.customer_phone}`,
        `Email: ${booking.customer_email}`,
        ``,
        `Vehicle: ${booking.vehicle_make} ${booking.vehicle_model} (${booking.vehicle_registration}) - ${booking.vehicle_type}`,
        `Service: ${booking.service_name}`,
        `Tyre Size: ${booking.tyre_size} x ${booking.tyre_quantity}`,
        `Additional Info: ${booking.additional_info || 'None'}`,
        ``,
        `Location: ${booking.location_address}, ${booking.postcode}`,
        `Access Notes: ${booking.access_instructions || 'None'}`,
        ``,
        `Preferred Appointment: ${booking.preferred_date} at ${booking.preferred_time}`,
      ].join('\n'),
    });
    return { sent: true };
  } catch (err) {
    console.error('Booking email notification error:', err.message);
    return { sent: false, reason: err.message };
  }
}

export async function sendEnquiryNotification(enquiry) {
  const transport = getTransporter();
  if (!transport) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  try {
    await transport.sendMail({
      from: env.smtp.from,
      to: env.smtp.bookingNotifyEmail,
      subject: `New Contact Enquiry — ${enquiry.subject || 'General Enquiry'}`,
      text: [
        `Name: ${enquiry.name}`,
        `Phone: ${enquiry.phone || 'Not provided'}`,
        `Email: ${enquiry.email}`,
        `Subject: ${enquiry.subject || 'General Enquiry'}`,
        ``,
        `Message:`,
        enquiry.message,
      ].join('\n'),
    });
    return { sent: true };
  } catch (err) {
    console.error('Enquiry email notification error:', err.message);
    return { sent: false, reason: err.message };
  }
}
