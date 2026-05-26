# Dashverse

> Drop a CSV. Get a shareable public dashboard URL. No accounts, no SQL.

Dashverse turns a spreadsheet into a clean, link-shareable dashboard in seconds.
This repo is the v0 of the wedge defined in `docs/product-brief.md`.

## Quick start (one command)

```bash
pnpm install
pnpm dev
```

Then open <http://localhost:3000>.

If you don't have pnpm:

```bash
npm install -g pnpm@11
```

## Stack (pinned — boring on purpose)

| Layer        | Choice                                      |
| ------------ | ------------------------------------------- |
| Runtime      | Node.js ≥ 22                                |
| Package mgr  | pnpm 11.3.0                                 |
| Framework    | Next.js 14 (App Router, TypeScript)         |
| Styling      | Tailwind CSS 3                              |
| Tests (unit) | Vitest                                      |
| Lint         | ESLint (`next lint`) + Prettier             |
| Persistence  | SQLite via `better-sqlite3` (next slice)    |
| Hosting      | Fly.io single machine + volume (next slice) |

Why these: the GUD-3 product brief prioritised stack boredom over cleverness.
One process, one file on disk, one demoable URL.

## Scripts

| Command             | What it does                           |
| ------------------- | -------------------------------------- |
| `pnpm dev`          | Run the dev server at `localhost:3000` |
| `pnpm build`        | Production build                       |
| `pnpm start`        | Start the production build             |
| `pnpm test`         | Run unit tests (Vitest)                |
| `pnpm test:watch`   | Watch-mode unit tests                  |
| `pnpm typecheck`    | `tsc --noEmit`                         |
| `pnpm lint`         | ESLint via `next lint`                 |
| `pnpm format`       | Format the repo with Prettier          |
| `pnpm format:check` | Verify formatting (used in CI)         |

## CI

GitHub Actions runs on every push and PR (see `.github/workflows/ci.yml`):

1. `pnpm format:check`
2. `pnpm lint`
3. `pnpm typecheck`
4. `pnpm test`
5. `pnpm build`

Any failure blocks the merge.

## Layout

```
src/
  app/             Next.js App Router pages and layout
  lib/             Pure modules (schema inference, etc.) with co-located tests
docs/
  product-brief.md Wedge, target user, scope, stack rationale
```

Tests live next to the code they test (`foo.ts` ↔ `foo.test.ts`). Keeps the
import path short and the file pair obvious.

## MVP slice (GUD-5)

The end-to-end flow is live:

1. Drop a CSV on `/` (or click the drop zone).
2. The CSV is parsed (PapaParse), types are inferred (`infer-schema.ts`),
   and the dashboard is persisted to SQLite (`better-sqlite3`) at
   `data/dashverse.db` (path configurable via `DASHVERSE_DATA_DIR`).
3. You're redirected to `/d/<slug>` — a server-rendered, shareable page
   with an auto-laid-out chart (line if a date column exists, otherwise
   bar by the first category column) plus a data preview table that
   shows each column's inferred type.

No auth, no accounts — the slug is the share token. Max upload size is
5 MB.

API for scripts:

```bash
curl -F "file=@sales.csv" http://localhost:3000/api/dashboards
# {"id":"abc1234567","url":"/d/abc1234567"}
```
