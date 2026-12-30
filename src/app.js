import express from 'express';
import healthRouter from './routes/health.js';
import itemsRouter from './routes/items.js';
import { initDb } from './db.js';

/**
 * Create a configured STA Express app.
 *
 * The app is NOT started automatically - call `app.listen()` yourself
 * or use `startServer()` from 'sta'.
 *
 * @param {object} [options]
 * @param {string} [options.dbPath]  SQLite file location
 *                                   (default: STA_DB_PATH env or <cwd>/data/sta.db)
 * @param {boolean} [options.silent] Disable request logging (default: false)
 * @returns {import('express').Express}
 */
export function createApp(options = {}) {
  if (options.dbPath) initDb(options.dbPath);

  const app = express();

  app.use(express.json());

  // Request logging middleware
  if (!options.silent) {
    app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
      next();
    });
  }

  // Routes
  app.use('/health', healthRouter);
  app.use('/items', itemsRouter);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

export default createApp;