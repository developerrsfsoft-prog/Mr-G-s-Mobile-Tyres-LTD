import { processAndSaveImage } from '../middleware/upload.js';
import { logActivity } from '../utils/activityLogger.js';

export async function uploadImage(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'Please select an image file to upload.' });
    }

    const prefix = typeof req.body?.folder === 'string' ? req.body.folder : 'upload';
    const saved = await processAndSaveImage(req.file.buffer, prefix);

    await logActivity({
      adminId: req.admin.id,
      action: 'IMAGE_UPLOADED',
      entityType: 'upload',
      entityId: saved.filename,
      details: `Uploaded WebP image ${saved.filename} (${saved.width}x${saved.height})`,
      ipAddress: req.ip,
    });

    return res.status(201).json({ image: saved });
  } catch (err) {
    if (err.message && err.message.includes('Input buffer')) {
      return res.status(400).json({ error: 'Uploaded file is not a valid image.' });
    }
    return next(err);
  }
}
