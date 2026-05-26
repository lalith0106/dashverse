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
| Runtime      | Node.js ≥ 20                                |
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

## What's next

This repo currently ships a branded landing page and the schema-inference
core. The MVP slice (drag-and-drop CSV → SQLite → public dashboard URL)
lives on the next issue.
