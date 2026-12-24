# 0006: Database and hosting

Replaces the JSON file of [0001](0001-architecture.md).

## Context

The app must be reachable from several devices, for free, with migrations one never has to think
about, and other projects should fit in the same place. The data is a few hundred kilobytes for one person.

## Decisions

- **Cloudflare D1 and Workers.** The database is SQLite, does not go to sleep, and can be restored to any
  minute of the last 7 days. Limits of the free plan in December 2026: 10 databases, 100 apps, 100,000
  requests a day and 10 ms of computing per request.
- **The plan stays one JSON document**, in one row. It is always read and written as a whole, so tables
  per kind of item would only add work, to every save and to every migration.
- **Format upgrades are TypeScript functions** (`shared/upgradePlan.ts`), applied when the plan is loaded.
  SQL migrations only concern the tables.
- **No backups of our own.** Those of Cloudflare are enough. Daily copies kept by the app were tried and judged
  too heavy.
- **No server framework.** There are two routes.
- **The laptop runs the same engine**, through Cloudflare's own tools.
- **Never online without a login**: see [0007](0007-login.md).

Rejected: Neon with Render (the app takes a minute to wake up, and the login is ours to build), Supabase
(paused after a week without use), Turso (joining Supabase, so its free plan is uncertain), Fly.io (needs a card, and may bill).

## Consequences

- Reading and checking a plan of 500 steps takes about 1 ms on the laptop, and 3 ms for 2,000 steps. It
  has not been measured on Cloudflare.
- A row is limited to 2 MB, thousands of steps. Photos or invoices would need file storage.
- The data cannot easily be queried in SQL.
- Cloudflare's new `cf` tool and version 2 of its Vite plugin are recent: expect changes when updating.
