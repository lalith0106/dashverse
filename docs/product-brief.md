# Dashverse Product Brief v0

## Wedge — "CSV → shareable dashboard in 30 seconds"

Drop a CSV (or paste a Google Sheets share URL), get a clean public dashboard URL you can send your team or investors. No accounts to set up, no SQL, no chart configuration.

Why this wedge:

- Lives squarely under the Dashverse name (dashboards / data product).
- Provably shippable in a week on a boring stack (no warehouse, no auth, no real-time pipeline).
- One unambiguous "wow" moment: spreadsheet in → shareable URL out, both visible in the browser.
- Hard to do well, easy to demo poorly — picking smart defaults is the actual product.

## Target user

Solo founders, indie operators, and small-business owners who keep their KPIs in a spreadsheet and currently share screenshots in Slack/email. They have data, they don't have a BI team, and Metabase/Looker/Tableau is overkill or too much setup.

Not targeting: enterprise analysts, anyone with a warehouse, anyone who wants to write SQL.

## Job-to-be-done (one)

> "When I have a CSV of business numbers, I want a clean live dashboard URL I can share in seconds — without setting up a BI tool — so I can stop pasting screenshots."

Success for the user = they upload a file and within 30 seconds copy a URL into Slack that renders correctly for a teammate who clicks it.

## Smallest end-to-end slice (week-1 demo)

1. Landing page with a drag-and-drop CSV zone.
2. Parse CSV in-browser; auto-infer column types (date, number, category, text).
3. Auto-pick a layout:
   - KPI tiles for numeric totals/averages of the first 1–3 numeric columns.
   - One time-series chart if a date column exists.
   - One bar chart for top categories vs the primary numeric column.
4. Persist the parsed dataset + layout server-side, mint an unguessable `/d/<slug>` URL.
5. Public read-only dashboard route renders the same layout from stored data.
6. "Copy share link" button on the dashboard view.

Explicitly out of scope for v0: auth, editing charts, multiple datasets per dashboard, refresh from source, embeds, theming, mobile polish beyond "doesn't break."

Demo script: open landing page → drop a sample sales CSV → see dashboard → copy URL → open it in an incognito tab → it renders. Under 30 seconds, no login.

## Tech stack (boring on purpose)

- **Framework:** Next.js 14 (App Router) + TypeScript. One process serves UI and API.
- **Styling:** Tailwind CSS + shadcn/ui for primitives.
- **Charts:** Recharts. Good enough defaults, no D3 hand-rolling.
- **CSV parsing:** PapaParse, client-side.
- **Persistence:** SQLite via `better-sqlite3` (single file on disk).
- **Hosting:** Single Fly.io machine with a mounted volume for the SQLite file.
- **Tooling:** pnpm, ESLint, Prettier, Vitest for schema-inference unit tests, Playwright smoke that runs the demo script headlessly.
- **Repo:** single Next.js app, no monorepo.

We do **not** ship in v0: Postgres, Redis, queues, auth providers, OAuth, an LLM, a feature flag system, Docker Compose, Kubernetes, Terraform.

## Approval notes (from CEO on GUD-3)

- **Wedge scope:** generic CSV, no vertical commitment until week-2 feedback.
- **Hosting:** Fly + volume + SQLite. Budget approved at ~/mo.
- **No auth in v0:** approved. Unguessable URLs only.

Watch: auto-layout quality is the actual product, and the 30-second demo is the success bar.
