import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import sharp from 'sharp';
import { env } from '../config/env.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export const uploadImageMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024, // 8MB max
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF.'));
    }
  },
}).single('image');

export async function processAndSaveImage(fileBuffer, prefix = 'img') {
  const safePrefix = String(prefix).replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'img';
  const uniqueId = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
  const filename = `${safePrefix}-${uniqueId}.webp`;

  // On Vercel serverless (ephemeral FS), return an optimised inline WebP data URI so images render reliably
  if (env.isVercel) {
    const { data, info } = await sharp(fileBuffer)
      .rotate()
      .resize({ width: 1200, height: 900, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer({ resolveWithObject: true });

    return {
      filename,
      url: `data:image/webp;base64,${data.toString('base64')}`,
      width: info.width,
      height: info.height,
      size: info.size,
    };
  }

  if (!fs.existsSync(env.uploadsDir)) {
    fs.mkdirSync(env.uploadsDir, { recursive: true });
  }

  const outputPath = path.join(env.uploadsDir, filename);

  // Sharp validates actual image bytes and converts to optimised WebP
  const metadata = await sharp(fileBuffer)
    .rotate()
    .resize({ width: 1600, height: 1200, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(outputPath);

  return {
    filename,
    url: `/uploads/${filename}`,
    width: metadata.width,
    height: metadata.height,
    size: metadata.size,
  };
}

export function deleteUploadedFileIfLocal(imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string' || !imageUrl.startsWith('/uploads/')) {
    return;
  }
  const filename = path.basename(imageUrl);
  const fullPath = path.join(env.uploadsDir, filename);
  if (fullPath.startsWith(env.uploadsDir) && fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (err) {
      console.error('Failed to delete uploaded file:', err.message);
    }
  }
}
