<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# How this panel is put together

- **Pages** load data with `withUser()` from `src/server/session.ts`, which checks the login beside the queries. Never read data in a page without it.
- **Changes** go through a service in `src/server`. A service takes `(actor, id?, input: Fields)`, reads fields with labels, calls `input.done()`, then writes inside `tx()` with `record()` for the history. `must(actor, right)` guards removing, shares, logins, publishing and setup.
- **Partners only look.** `act()` and `record()` refuse every change from a partner's login, except to their own password. On the screens, anything that changes something hides itself: client parts ask `useMayChange()`, pages ask `can(user, 'change')`. What a form holds must also be readable without the form.
- **Two themes.** Colours come from the tokens in `src/app/globals.css`, each one a `light-dark()` pair. `on-frame` text belongs on the frame around the page, `text` on the sheet.
- **Money** is whole paise in a double-entry book (`src/lib/ledger.ts`). Work totals out from the entries. Never store a balance.
- **Days** are `YYYY-MM-DD` in India time and moments are UTC ISO text (`src/lib/dates.ts`).
- **The website's addresses** (`/api/inquiries`, `/api/subscribers`, `/api/blogs`) and tables must keep their answers and shape. `tests/routes/website.test.ts` holds them.
- **The website saves by itself.** It writes enquiries and sign-ups straight into `leads` and `subscribers`, without a number, and reads `blogs`. Nothing it leaves out may become compulsory, or its visitors' messages are lost. `tests/db/website-tables.test.ts` runs its own statements.
- **Tables** change only by a new step in `src/server/schema.ts`, safe to run twice. A preview shares the live database, so it never runs a step on tables that exist: code has to read them as they were, too.
- **Words on screen** are plain sentences in simple English. No capitals for labels, no jargon, no dashes between clauses.
- **This repository can be read by others.** No real names of clients, amounts, phone numbers, bills or keys, in code, tests or commit messages. Sample data is invented (`scripts/sample-data.mjs`).
- Before a change is done: `npm run typecheck`, `npm run lint`, `npm test`, and look at the page on a phone width in both themes.
