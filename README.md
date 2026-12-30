# STA (Simple App to API)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="sta.svg">
  <img src="sta.svg" width="120">
</picture>

A lightweight, publishable **ES module**: REST API with a SQLite backend and a Markdown checklist importer. Use it as an npm package, as a CLI, or import the pieces you need.

- **npm package** — `npm install @lsnnmp/satapi`
- **CLI** — `npx @lsnnmp/satapi serve` / `npx @lsnnmp/satapi import checklist.md`
- **JS module** — `import { createApp, startServer } from '@lsnnmp/satapi'`

## Features

- **REST API** with Express.js and SQLite (via better-sqlite3)
- **Endpoints**: Health check, CRUD for items
- **Markdown Checklist Importer**: import plain-text/Markdown checklists via CLI or API
- **Clean ESM module** with subpath exports — import only what you need
- **CLI** (`satapi serve` / `satapi import`)
- **Zero-config database** — created automatically, path configurable
- **Cross-platform** — runs on Linux, Windows, macOS

## Install

```bash
npm install @lsnnmp/satapi

# or run without installing
npx @lsnnmp/satapi serve
```

Requires Node.js >= 22.

## Quick Start

### As a CLI

```bash
# Start the API server (http://localhost:3000)
npx @lsnnmp/satapi serve

# Start on a custom port
npx @lsnnmp/satapi serve --port 8080

# Preview a checklist import (dry run)
npx @lsnnmp/satapi import data/checklist.md --dry-run

# Import a checklist
npx @lsnnmp/satapi import data/checklist.md

# Clear existing items before import
npx @lsnnmp/satapi import data/checklist.md --clear
```

### As a module

```js
import { createApp, startServer } from '@lsnnmp/satapi';

// Option 1: start the built-in server
startServer(3000);

// Option 2: embed the app in your own Express setup
const app = createApp({ dbPath: './my-data.db' });
app.listen(4000);
```

```js
// Use the database layer directly
import { createItem, getAllItems, updateItem, deleteItem } from '@lsnnmp/satapi/db';

createItem('Buy milk', '2% fat');
console.log(getAllItems());
```

```js
// Parse or import Markdown checklists
import { parseMarkdownChecklist } from '@lsnnmp/satapi/parser';
import { importChecklist } from '@lsnnmp/satapi/importer';

const items = parseMarkdownChecklist('- [ ] Milk\n- [x] Eggs');
// [{ title: 'Milk', completed: false }, { title: 'Eggs', completed: true }]

const result = importChecklist('./checklist.md', { clear: false });
// { total, imported, skipped, cleared, items }
```

## Module API

| Export | From | Description |
|--------|------|-------------|
| `createApp(options?)` | `@lsnnmp/satapi` / `@lsnnmp/satapi/app` | Build the configured Express app (does not listen) |
| `startServer(port?, options?)` | `@lsnnmp/satapi` / `@lsnnmp/satapi/server` | Create the app and start listening |
| `initDb(path?)`, `getDb()`, `closeDb()`, `getDbPath()` | `@lsnnmp/satapi` / `@lsnnmp/satapi/db` | Database lifecycle |
| `getAllItems`, `getItemById`, `createItem`, `updateItem`, `deleteItem` | `@lsnnmp/satapi` / `@lsnnmp/satapi/db` | Item CRUD |
| `parseMarkdownChecklist(content)`, `parseChecklistFile(path)` | `@lsnnmp/satapi` / `@lsnnmp/satapi/parser` | Markdown checklist parsing |
| `importChecklist(path, options?)` | `@lsnnmp/satapi` / `@lsnnmp/satapi/importer` | Parse + insert a checklist file |

### `createApp(options)`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `dbPath` | `string` | `STA_DB_PATH` env or `<cwd>/data/sta.db` | SQLite file location |
| `silent` | `boolean` | `false` | Disable request logging |

## CLI Reference

```
satapi <command> [options]

Commands:
  serve                 Start the REST API server
  import <file>         Import a Markdown checklist into the database

Serve options:
  --port <n>            Port to listen on (default: 3000 or PORT env variable)

Import options:
  --dry-run             Preview parsed items without importing
  --clear               Delete all existing items before importing
  -h, --help            Show help

Global options:
  -h, --help            Show help message
  -v, --version         Show version
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/items` | List all items |
| POST | `/items` | Create new item |
| GET | `/items/:id` | Get item by ID |
| PUT | `/items/:id` | Update item |
| DELETE | `/items/:id` | Delete item |

## curl Examples

```bash
# Health check
curl http://localhost:3000/health

# List all items
curl http://localhost:3000/items

# Create an item
curl -X POST http://localhost:3000/items \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy milk", "description": "2% fat"}'

# Get a specific item
curl http://localhost:3000/items/1

# Update an item
curl -X PUT http://localhost:3000/items/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy organic milk", "completed": true}'

# Delete an item
curl -X DELETE http://localhost:3000/items/1
```

## Checklist Format

```markdown
# Title (ignored)

## Subtitle (ignored)

- [ ] Unchecked item
- [x] Completed item
- [ ] Another item
```

Supported formats:
- `- [ ]` or `- [x]` (dash)
- `* [ ]` or `* [x]` (asterisk)
- Case insensitive: `[x]`, `[X]`, `[ ]`
- Plain list items without checkboxes default to unchecked
- Headers (`#`, `##`) and plain text are ignored

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port (when using `sta serve` without `--port`) |
| `STA_DB_PATH` | `<cwd>/data/sta.db` | SQLite database file location |

The database (and its parent directory) is created automatically on first use.
WAL mode is enabled for better concurrency.

### Schema

```sql
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  completed INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Project Structure

```
sta/
├── bin/
│   └── sta.js              # CLI entry (satapi command)
├── src/
│   ├── index.js            # Public module API
│   ├── app.js              # createApp() Express factory
│   ├── server.js           # startServer()
│   ├── db.js               # SQLite database operations
│   ├── cli.js              # CLI commands (serve / import)
│   ├── routes/
│   │   ├── health.js       # GET /health
│   │   └── items.js        # CRUD /items
│   └── importer/
│       ├── parser.js       # Markdown checklist parser
│       └── importer.js     # importChecklist()
├── test/
│   ├── items.test.js       # API endpoint tests (node:test)
│   └── parser.test.js      # Parser unit tests (node:test)
├── data/
│   └── checklist.md        # Sample checklist
├── package.json
└── README.md
```

## Extending the API

### Adding a New Endpoint

1. Create a new route file in `src/routes/`
2. Import and mount it in `createApp()` in `src/app.js`
3. Add tests in `test/`

Example — adding a `/categories` endpoint:

```javascript
// src/routes/categories.js
import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

router.get('/', (req, res) => {
  const categories = getDb().prepare('SELECT * FROM categories').all();
  res.json(categories);
});

export default router;
```

Then in `src/app.js`:

```javascript
import categoriesRouter from './routes/categories.js';
// inside createApp():
app.use('/categories', categoriesRouter);
```

### Adding Fields to Items

1. Update the schema in `src/db.js`
2. Update the `createItem` and `updateItem` functions
3. The API will automatically handle new fields

## Development

```bash
git clone https://github.com/lsnnmp-byte/STA.git
cd STA
npm install

# Run tests (Node.js built-in test runner)
npm test

# Start the server in dev mode (auto-reload)
npm run dev

# Import the sample checklist
npm run import -- data/checklist.md
```

## Publishing

```bash
npm test        # runs automatically via prepublishOnly
npm publish
```

## License

MIT — see [LICENSE](LICENSE)