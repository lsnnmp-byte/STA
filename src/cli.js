import fs from 'node:fs';
import path from 'node:path';
import { parseMarkdownChecklist } from './importer/parser.js';
import { importChecklist } from './importer/importer.js';
import { startServer } from './server.js';

const HELP = `STA - Simple App to API

Usage:
  satapi <command> [options]

Commands:
  serve                 Start the REST API server
  import <file>         Import a Markdown checklist into the database

Serve options:
  --port <n>            Port to listen on (default: 3000 or PORT env variable)

Import options:
  --dry-run             Preview parsed items without importing
  --clear               Delete all existing items before importing
  -h, --help            Show help for the command

Global options:
  -h, --help            Show this help message
  -v, --version         Show version

Examples:
  satapi serve --port 8080
  satapi import checklist.md --dry-run
  satapi import checklist.md --clear
`;

function readVersion() {
  try {
    const pkg = JSON.parse(
      fs.readFileSync(new URL('../package.json', import.meta.url), 'utf-8')
    );
    return pkg.version;
  } catch {
    return 'unknown';
  }
}

function parseArgs(args) {
  const flags = {};
  const positional = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--port') {
      flags.port = args[++i];
    } else if (arg.startsWith('--port=')) {
      flags.port = arg.slice('--port='.length);
    } else if (arg === '--dry-run') {
      flags.dryRun = true;
    } else if (arg === '--clear') {
      flags.clear = true;
    } else if (arg === '-h' || arg === '--help') {
      flags.help = true;
    } else {
      positional.push(arg);
    }
  }

  return { flags, positional };
}

function serve(args) {
  const { flags } = parseArgs(args);

  if (flags.help) {
    console.log(
      'Usage: satapi serve [--port <n>]\n\nOptions:\n  --port <n>   Port to listen on (default: 3000 or PORT env variable)'
    );
    return 0;
  }

  const port = flags.port !== undefined
    ? Number(flags.port)
    : Number(process.env.PORT || 3000);

  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    console.error(`Error: Invalid port: ${flags.port ?? process.env.PORT}`);
    return 1;
  }

  startServer(port);
  return 0;
}

function importCommand(args) {
  const { flags, positional } = parseArgs(args);
  const filePath = positional[0];

  if (flags.help || !filePath) {
    console.log(
      'Usage: satapi import <file> [options]\n\n' +
      'Options:\n' +
      '  --dry-run   Preview parsed items without importing\n' +
      '  --clear     Delete all existing items before importing\n\n' +
      'Input format: Markdown checklist file with items like:\n' +
      '  - [ ] Unchecked item\n' +
      '  - [x] Completed item'
    );
    return filePath || flags.help ? 0 : 1;
  }

  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    console.error(`Error: File not found: ${resolved}`);
    return 1;
  }

  if (flags.dryRun) {
    const items = parseMarkdownChecklist(fs.readFileSync(resolved, 'utf-8'));
    if (items.length === 0) {
      console.log('No valid checklist items found in file.');
      return 0;
    }
    console.log(`Found ${items.length} item(s) in ${path.basename(resolved)}`);
    console.log('\n--- DRY RUN (no changes made) ---');
    items.forEach((item, i) => {
      console.log(`  ${i + 1}. [${item.completed ? 'x' : ' '}] ${item.title}`);
    });
    return 0;
  }

  const result = importChecklist(resolved, { clear: flags.clear });

  if (result.total === 0) {
    console.log('No valid checklist items found in file.');
    return 0;
  }

  console.log(`Found ${result.total} item(s) in ${path.basename(resolved)}`);
  if (flags.clear) {
    console.log(`Cleared ${result.cleared} existing item(s).`);
  }
  console.log('\nImporting items...');
  for (const item of result.items) {
    console.log(`  \u2713 [${item.completed ? 'x' : ' '}] ${item.title} (id: ${item.id})`);
  }
  console.log(`\nDone! Imported: ${result.imported}, Skipped: ${result.skipped}`);

  return result.skipped > 0 ? 1 : 0;
}

/**
 * Run the STA CLI. Returns a process exit code.
 *
 * @param {string[]} [argv] - arguments (without node and script path)
 * @returns {number} exit code
 */
export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes('-v') || argv.includes('--version')) {
    console.log(readVersion());
    return 0;
  }

  const [command, ...rest] = argv;

  if (!command || command === '-h' || command === '--help' || command === 'help') {
    console.log(HELP);
    return 0;
  }

  if (command === 'serve') return serve(rest);
  if (command === 'import') return importCommand(rest);

  console.error(`Error: Unknown command "${command}"\n`);
  console.log(HELP);
  return 1;
}