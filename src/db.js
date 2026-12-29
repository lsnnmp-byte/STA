import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '..', '..', 'data', 'sta.db');
const db = new Database(dbPath);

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

export function getAllItems() {
  return db.prepare('SELECT * FROM items ORDER BY id DESC').all();
}

export function getItemById(id) {
  return db.prepare('SELECT * FROM items WHERE id = ?').get(id);
}

export function createItem(title, description = '') {
  const result = db.prepare(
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

  const result = db.prepare(
    `UPDATE items SET ${updates.join(', ')} WHERE id = ?`
  ).run(...params);

  if (result.changes === 0) return null;
  return getItemById(id);
}

export function deleteItem(id) {
  const result = db.prepare('DELETE FROM items WHERE id = ?').run(id);
  return result.changes > 0;
}

export default db;