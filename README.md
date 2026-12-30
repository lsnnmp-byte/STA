# STA (Simple App to API)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
  <img src="https://ibb.co/0yfKzB7K" alt="STA logo" width="120">
</picture>

A lightweight REST API with SQLite backend and Markdown checklist importer.

## Features

- **REST API** with Express.js and SQLite (via better-sqlite3)
- **Endpoints**: Health check, CRUD for items
- **Markdown Checklist Importer**: Import plain-text/Markdown checklists via CLI
- **Clean, modular structure** - easy to extend
- **Cross-platform** - runs on Linux, Windows, macOS

## Quick Start

```bash
# Install dependencies
npm install

# Start the API server
npm start

# Or run in development mode with auto-reload
npm run dev

# Import a checklist
npm run import -- data/checklist.md
```

The API will be available at `http://localhost:3000`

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

## Checklist Importer

Import Markdown checklists into the API:

```bash
# Import a checklist (dry run first)
npm run import -- data/checklist.md --dry-run

# Actually import
npm run import -- data/checklist.md

# Clear existing items before import
npm run import -- data/checklist.md --clear
```

### Supported Markdown Format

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

## Project Structure

```
sta/
├── src/
│   ├── app.js              # Express app entry point
│   ├── db.js               # SQLite database operations
│   ├── routes/
│   │   ├── health.js       # GET /health
│   │   └── items.js        # CRUD /items
│   └── importer/
│       ├── parser.js       # Markdown checklist parser
│       └── index.js        # CLI importer
├── test/
│   ├── items.test.js       # API endpoint tests
│   └── importer/
│       └── parser.test.js  # Parser unit tests
├── data/
│   ├── checklist.md        # Sample checklist
│   └── sta.db              # SQLite database (created on first run)
├── package.json
└── README.md
```

## Extending the API

### Adding a New Endpoint

1. Create a new route file in `src/routes/`
2. Import and mount in `src/app.js`
3. Add tests in `test/`

Example - adding a `/categories` endpoint:

```javascript
// src/routes/categories.js
import express from 'express';
import db from '../db.js';

const router = express.Router();

router.get('/', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories').all();
  res.json(categories);
});

export default router;
```

Then in `app.js`:
```javascript
import categoriesRouter from './routes/categories.js';
app.use('/categories', categoriesRouter);
```

### Adding Fields to Items

1. Update the database schema in `src/db.js`
2. Update the `createItem` and `updateItem` functions
3. The API will automatically handle new fields

### Adding Authentication

The API is currently open. To add authentication:

1. Install `jsonwebtoken` and `bcrypt`
2. Add a middleware in `app.js` to verify JWT tokens
3. Protect routes that need authentication

```javascript
import jwt from 'jsonwebtoken';

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
};

app.use('/items', auth); // Protect all item routes
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

Tests cover:
- Parser unit tests (Markdown parsing)
- API endpoint tests (all CRUD operations)
- Health check endpoint

## Database

SQLite database (`data/sta.db`) is created automatically on first run.
Uses WAL mode for better concurrency.

Schema:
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

## License

MIT
