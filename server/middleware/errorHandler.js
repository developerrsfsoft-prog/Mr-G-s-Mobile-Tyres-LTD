import { ZodError } from 'zod';
import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Image file exceeds the 8MB size limit.' });
  }

  const msg = String(err?.message || '');
  if (err?.code === 'SQLITE_CONSTRAINT_UNIQUE' || msg.includes('UNIQUE constraint failed')) {
    return res.status(409).json({ error: 'A record with that unique value (e.g. slug or email) already exists.' });
  }

  if (err?.code === 'SQLITE_CONSTRAINT_FOREIGNKEY' || msg.includes('FOREIGN KEY constraint failed')) {
    return res.status(400).json({ error: 'Invalid reference to a related record.' });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode >= 500 && env.isProduction
      ? 'An unexpected server error occurred.'
      : err.message || 'An unexpected error occurred.';

  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  return res.status(statusCode).json({ error: message });
}
