/**
 * Express Loader — serves API, static public assets, and SPA fallback for the Expo web build.
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRoutes from '../routes/api.js';
import { errorHandler } from '../app/middlewares/errorHandler.js';
import { notFoundHandler } from '../app/middlewares/notFoundHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const webIndex = path.join(rootDir, 'public', 'index.html');

export default (app) => {
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  const allowedOrigins = [
    process.env.FRONTEND_URL,
    process.env.ADMIN_URL,
    process.env.APP_URL,
    'https://interiorsdesignworld.neighshopglobal.com',
    'http://interiorsdesignworld.neighshopglobal.com',
    'https://backend.interiorsdesignworld.neighshopglobal.com',
    'http://localhost:8081',
    'http://127.0.0.1:8081',
    'http://localhost:19006',
    'http://127.0.0.1:19006',
    'http://localhost:4174',
    'http://127.0.0.1:4174',
  ].filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
    })
  );

  // Static assets (Expo web build + uploads/designs)
  app.use(express.static(path.join(rootDir, 'public')));

  // API routes
  app.use('/api', apiRoutes);

  // SPA fallback: serve Expo web build
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(webIndex, (err) => {
      if (err) next();
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
