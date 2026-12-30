/**
 * STA - Simple App to API
 *
 * REST API with SQLite backend and Markdown checklist importer.
 *
 * Usage:
 *   import { createApp, startServer } from '@lsnnmp/satapi';
 *   import { parseMarkdownChecklist } from '@lsnnmp/satapi/parser';
 */

export { createApp } from './app.js';
export { startServer } from './server.js';

export {
  initDb,
  getDb,
  closeDb,
  getDbPath,
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
} from './db.js';

export { parseMarkdownChecklist, parseChecklistFile } from './importer/parser.js';
export { importChecklist } from './importer/importer.js';

import { createApp } from './app.js';
import { startServer } from './server.js';
import * as db from './db.js';
import { parseMarkdownChecklist, parseChecklistFile } from './importer/parser.js';
import { importChecklist } from './importer/importer.js';

export default {
  createApp,
  startServer,
  db,
  parseMarkdownChecklist,
  parseChecklistFile,
  importChecklist
};