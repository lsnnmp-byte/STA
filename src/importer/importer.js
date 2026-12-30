import fs from 'node:fs';
import { parseMarkdownChecklist } from './parser.js';
import { getAllItems, createItem, updateItem, deleteItem } from '../db.js';

/**
 * Import a Markdown checklist file into the STA database.
 *
 * @param {string} filePath - path to a Markdown file containing checklist items
 * @param {object} [options]
 * @param {boolean} [options.clear] Delete all existing items before importing
 * @returns {{
 *   total: number,
 *   imported: number,
 *   skipped: number,
 *   cleared: number,
 *   items: Array<{ id: number|bigint, title: string, completed: boolean }>
 * }}
 */
export function importChecklist(filePath, options = {}) {
  const { clear = false } = options;

  const content = fs.readFileSync(filePath, 'utf-8');
  const items = parseMarkdownChecklist(content);

  const result = {
    total: items.length,
    imported: 0,
    skipped: 0,
    cleared: 0,
    items: []
  };

  if (clear) {
    for (const existing of getAllItems()) {
      deleteItem(existing.id);
      result.cleared++;
    }
  }

  for (const item of items) {
    try {
      const created = createItem(item.title, '');
      if (item.completed) {
        updateItem(created.id, { completed: true });
      }
      result.imported++;
      result.items.push({ ...item, id: created.id });
    } catch {
      result.skipped++;
    }
  }

  return result;
}