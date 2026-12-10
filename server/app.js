import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import pageRoutes from './routes/pageRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import { serveRobots, serveSitemap } from './controllers/sitemapController.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  app.use(
    cors({
      origin: env.isProduction && !env.isVercel ? [env.siteUrl, env.clientUrl] : true,
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '4mb' }));
  app.use(express.urlencoded({ extended: true, limit: '4mb' }));

  // Serve uploaded WebP images securely
  if (!fs.existsSync(env.uploadsDir)) {
    fs.mkdirSync(env.uploadsDir, { recursive: true });
  }
  app.use(
    '/uploads',
    express.static(env.uploadsDir, {
      maxAge: '7d',
      immutable: false,
      index: false,
    })
  );

  // Technical SEO dynamic endpoints
  app.get('/sitemap.xml', serveSitemap);
  app.get('/robots.txt', serveRobots);

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: "Mr G's Mobile Tyres LTD API", timestamp: new Date().toISOString() });
  });

  // REST API routes
  app.use('/api', apiLimiter);
  app.use('/api/admin', authRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/locations', locationRoutes);
  app.use('/api/pages', pageRoutes);
  app.use('/api', contentRoutes);

  // Serve built React frontend in production (when client/dist exists)
  if (fs.existsSync(env.clientDistDir)) {
    app.use(express.static(env.clientDistDir, { maxAge: '1d' }));
    app.get(/^(?!\/api\/|\/uploads\/).*/, (_req, res) => {
      res.sendFile(path.join(env.clientDistDir, 'index.html'));
    });
  }

  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
}
