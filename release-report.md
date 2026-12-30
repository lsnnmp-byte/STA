# STA Release Report — v1.1.0

**Date:** 2026-12-30
**Project:** STA (Simple App to API) — https://github.com/lsnnmp-byte/STA
**Publisher:** `lsnnmp` (npm) / `lsnnmp-byte` (GitHub)

## Release Summary

| Artifact | Status | Link |
|----------|--------|------|
| npm package | ✅ Published | https://www.npmjs.com/package/@lsnnmp/satapi |
| Git commit | ✅ Pushed to `master` | `81b1553` — https://github.com/lsnnmp-byte/STA/commit/81b1553 |
| Git tag | ✅ Pushed | `v1.1.0` — https://github.com/lsnnmp-byte/STA/tree/v1.1.0 |
| GitHub release | ✅ Created | https://github.com/lsnnmp-byte/STA/releases/tag/v1.1.0 |
| Tests | ✅ 27/27 passing | `npm test` (Node.js built-in test runner) |
| npx smoke test | ✅ Works | `npx @lsnnmp/satapi --version` → `1.1.0` |

## Package Details

- **Name:** `@lsnnmp/satapi` (scoped — see "Naming" below)
- **Version:** `1.1.0`
- **License:** MIT
- **Node requirement:** >= 22
- **Dependencies:** `express` ^4.21.2, `better-sqlite3` ^13.2.0
- **Tarball:** 13 files, 8.8 kB (unpacked 27.5 kB)
- **CLI command:** `satapi` (`satapi serve`, `satapi import <file>`)
- **Install:** `npm install @lsnnmp/satapi`
- **Try without installing:** `npx @lsnnmp/satapi serve`

## Naming History

1. Requested name: `SATApi` — **invalid on npm** (package names cannot contain uppercase letters).
2. Tried `satapi` — **rejected by npm** (E403: "Package name too similar to existing package `sat-api`").
3. Final: **`@lsnnmp/satapi`** — scoped under the publisher's npm username, as npm itself suggested. Published with `--access=public` so it is freely installable.

## What Changed in v1.1.0

### Module conversion (the main goal)
- New public entry `src/index.js` with ESM `exports` map and subpath exports:
  - `@lsnnmp/satapi` — full API (createApp, startServer, db CRUD, parser, importer)
  - `@lsnnmp/satapi/app` — `createApp()` Express factory
  - `@lsnnmp/satapi/server` — `startServer()`
  - `@lsnnmp/satapi/db` — database lifecycle + item CRUD
  - `@lsnnmp/satapi/parser` — Markdown checklist parser
  - `@lsnnmp/satapi/importer` — `importChecklist()`
- `src/app.js` no longer auto-starts a server on import — it exports a `createApp(options)` factory, so the package is safe to import from any app or test suite.
- New CLI entry `bin/sta.js` exposed as the `satapi` bin: `serve` and `import` subcommands with `--port`, `--dry-run`, `--clear`, `--help`, `--version`.
- `files` whitelist in package.json — only `bin/`, `src/`, README and LICENSE are published.
- Added `LICENSE` (MIT), `engines`, `repository`, `bugs`, `homepage`, `prepublishOnly` (runs tests before every publish).

### Bug fixes
- `src/importer/parser.js` had a **SyntaxError** (`import` statement inside a function body) that made the whole module unloadable — fixed.
- Importer `--clear` was a no-op stub that only printed "Would delete" — now actually deletes existing items.
- Database path was hard-coded relative to the source tree (broken for installed packages) — now configurable via `STA_DB_PATH` env var, `initDb(path)`, or `createApp({ dbPath })`; parent directories are created automatically.

### Dependency / test updates
- `better-sqlite3` 9.6 → 13.2 (9.6 has no prebuilt binaries for modern Node and fails to install without Visual Studio build tools).
- Tests migrated from jest (which required `--experimental-vm-modules` and doesn't support current Node) to the Node.js built-in test runner — **27 tests, all passing**; jest removed from devDependencies.
- API tests now run against an isolated temp SQLite database instead of the repo's `data/sta.db`.

## Commands Used (release pipeline)

```bash
# 1. Prepare & verify
npm install
npm test                                  # 27/27 passing
npm pack --dry-run                        # inspect tarball contents

# 2. Commit & push
git add -A
git commit -m "Release v1.1.0: ESM module + CLI, published as @lsnnmp/satapi on npm"
git push origin master

# 3. Publish to npm (2FA bypass token via temporary --userconfig file, deleted afterwards)
npm publish --userconfig <temp-npmrc>     # + @lsnnmp/satapi@1.1.0

# 4. Verify
npm view '@lsnnmp/satapi' version         # 1.1.0
npx -y '@lsnnmp/satapi' --version         # 1.1.0

# 5. Tag & GitHub release
git tag -a v1.1.0 -m "STA v1.1.0 - ESM module + CLI, published as @lsnnmp/satapi on npm"
git push origin v1.1.0
gh release create v1.1.0 --title "v1.1.0 - ESM module + CLI (npm: @lsnnmp/satapi)" --notes-file sta-release-notes.md
```

## Notes & Follow-ups

- **npm token:** publishing used a Granular Access Token with "Bypass 2FA" via a temporary `.npmrc` outside the repository (deleted immediately after publishing; never committed). The first token lacked the bypass-2FA option and was replaced. Consider revoking/rotating the token at https://www.npmjs.com/settings/lsnnmp/tokens if it is no longer needed.
- **Commit history:** the v1.1.0 commit was amended once (package rename `satapi` → `@lsnnmp/satapi`) and the branch force-pushed before tagging; the final tag `v1.1.0` points at `81b1553`, the exact commit that was published to npm.
- **Next version:** bump `version` in `package.json`, run `npm test`, `npm publish`, then tag + `gh release create` as above.