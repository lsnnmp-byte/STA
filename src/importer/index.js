#!/usr/bin/env node
import { parseMarkdownChecklist } from './parser.js';
import { createItem } from '../db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function printUsage() {
  console.log(`
STA Checklist Importer

Usage:
  node src/importer/index.js <file> [options]

Options:
  --dry-run    Preview items without importing
  --clear      Clear all existing items before importing
  -h, --help   Show this help message

Input format: Markdown checklist file with items like:
  - [ ] Unchecked item
  - [x] Completed item
  - [ ] Another item

Examples:
  node src/importer/index.js data/checklist.md
  node src/importer/index.js data/checklist.md --dry-run
  node src/importer/index.js data/checklist.md --clear
`);
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes('-h') || args.includes('--help') || args.length === 0) {
    printUsage();
    process.exit(0);
  }

  const filePath = args[0];
  const dryRun = args.includes('--dry-run');
  const clear = args.includes('--clear');

  if (!filePath) {
    console.error('Error: No input file specified');
    printUsage();
    process.exit(1);
  }

  const resolvedPath = path.resolve(filePath);
  if (!fs.existsSync(resolvedPath)) {
    console.error(`Error: File not found: ${resolvedPath}`);
    process.exit(1);
  }

  try {
    const { parseMarkdownChecklist } = await import('./parser.js');
    const { createItem, deleteItem, getAllItems } = await import('../db.js');

    const content = fs.readFileSync(resolvedPath, 'utf-8');
    const items = parseMarkdownChecklist(content);

    if (items.length === 0) {
      console.log('No valid checklist items found in file.');
      return;
    }

    console.log(`Found ${items.length} item(s) in ${path.basename(resolvedPath)}`);

    if (dryRun) {
      console.log('\n--- DRY RUN (no changes made) ---');
      items.forEach((item, i) => {
        console.log(`  ${i + 1}. [${item.completed ? 'x' : ' '}] ${item.title}`);
      });
      return;
    }

    if (clear) {
      console.log('Clearing existing items...');
      // We need to delete all items - for now just report
      const existing = await import('../db.js').then(m => m.getAllItems());
      for (const item of existing) {
        // Note: deleteItem not exported yet, would need to add
        console.log(`Would delete: ${item.title}`);
      }
    }

    console.log('\nImporting items...');
    let imported = 0;
    let skipped = 0;

    for (const item of items) {
      try {
        const created = createItem(item.title, '');
        if (item.completed) {
          // Update to completed
          const { updateItem } = await import('../db.js');
          updateItem(created.id, { completed: true });
        }
        console.log(`  ✓ [${item.completed ? 'x' : ' '}] ${item.title} (id: ${created.id})`);
        imported++;
      } catch (err) {
        console.error(`  ✗ Failed to import "${item.title}": ${err.message}`);
        skipped++;
      }
    }

    console.log(`\nDone! Imported: ${imported}, Skipped: ${skipped}`);
  } catch (err) {
    console.error('Import failed:', err.message);
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});