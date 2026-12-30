import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Default database location: <cwd>/data/sta.db
 *
 * Override with the STA_DB_PATH environment variable,
 * initDb(customPath) or createApp({ dbPath }).
 */
function defaultDbPath() {
  return path.resolve(process.cwd(), 'data', 'sta.db');
}

let db = null;
let activePath = null;

/**
 * Open (or re-open) the SQLite database and ensure the schema exists.
 * Calling this again with the same path is a no-op.
 *
 * @param {string} [dbPath] - database file location
 * @returns {import('better-sqlite3').Database}
 */
export function initDb(dbPath) {
  const target = path.resolve(dbPath || process.env.STA_DB_PATH || defaultDbPath());

  if (db && activePath === target) return db;
  if (db) db.close();

  fs.mkdirSync(path.dirname(target), { recursive: true });

  db = new Database(target);

  // Enable WAL mode for better concurrency
  db.pragma('journal_mode = WAL');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      completed INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  activePath = target;
  return db;
}

/**
 * Get the active database connection, opening the default one if needed.
 *
 * @returns {import('better-sqlite3').Database}
 */
export function getDb() {
  if (!db) initDb();
  return db;
}

/**
 * Close the active database connection (mostly useful in tests/scripts).
 */
export function closeDb() {
  if (db) {
    db.close();
    db = null;
    activePath = null;
  }
}

/**
 * Absolute path of the currently open database file, or null if none is open.
 *
 * @returns {string | null}
 */
export function getDbPath() {
  return activePath;
}

export function getAllItems() {
  return getDb().prepare('SELECT * FROM items ORDER BY id DESC').all();
}

export function getItemById(id) {
  return getDb().prepare('SELECT * FROM items WHERE id = ?').get(id);
}

export function createItem(title, description = '') {
  const result = getDb().prepare(
    'INSERT INTO items (title, description) VALUES (?, ?)'
  ).run(title, description);
  return { id: result.lastInsertRowid, title, description, completed: 0 };
}

export function updateItem(id, { title, description, completed }) {
  const updates = [];
  const params = [];

  if (title !== undefined) {
    updates.push('title = ?');
    params.push(title);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    params.push(description);
  }
  if (completed !== undefined) {
    updates.push('completed = ?');
    params.push(completed ? 1 : 0);
  }

  if (updates.length === 0) return null;

  updates.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  const result = getDb().prepare(
    `UPDATE items SET ${updates.join(', ')} WHERE id = ?`
  ).run(...params);

  if (result.changes === 0) return null;
  return getItemById(id);
}

export function deleteItem(id) {
  const result = getDb().prepare('DELETE FROM items WHERE id = ?').run(id);
  return result.changes > 0;
}