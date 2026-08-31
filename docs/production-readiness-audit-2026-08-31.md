# Production Readiness Audit — 2026-08-31

Supersedes `production-readiness-audit-2026-07-10.md`.

## Verification performed

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | **passes** |
| `npm run build` | **passes** (exit 0, 95 API routes + 15 pages emitted) |
| `npm audit --omit=dev` | **7 vulnerabilities (6 high, 1 moderate)** |
| Test suite | **none exists** |
| CI pipeline | **none exists** |
| Version control | **`.git` is empty — no repository, no history** |

Inventory: 488 TypeScript/TSX source files, 95 API routes, 15 pages.

## Verdict

**Not ready to sell as a multi-tenant SaaS. Close to ready as a single-company internal tool.**

That distinction is the whole finding, and it hinges on one thing.

`src/lib/db.ts` deliberately places every signup into one shared organization
(`SHARED_ORG_SLUG = 'webfarm'`), and documents why: the data layer accepts a
`tenantId` but does not filter by it. So there is **no cross-tenant data leak
today** — because there is only ever one tenant. The isolation boundary is not
broken; it does not exist yet.

That makes the deployment decision a fork:

- **Deploy for one company (internal CRM/growth tool):** viable after the
  short list below. The shared-org design is honest and safe for that use.
- **Sell to multiple customers:** blocked. Onboarding a second organization
  today would expose every customer's leads, invoices, contracts and payments
  to every other customer, on the first request.

## Blockers for multi-tenant release

### 1. Tenant isolation is not implemented (critical)

82 of the 90 authenticated routes extract the tenant from the verified token
and then never use it:

```ts
// src/app/api/growth/leads/route.ts
const tenantId = auth.organization_id;          // read...
const [rows] = await pool.query(
  'SELECT * FROM growth_leads ORDER BY id DESC' // ...never applied
);
```

Only 6 routes actually constrain a query by tenant. This is a data-layer
refactor, not a route-by-route patch: the fix is repository methods that
*require* a tenant id, so an unscoped query cannot be written, plus
integration tests that assert org A cannot read org B.

The July audit named 3 offending routes. The real number is 82.

### 2. No authorization model (critical)

Zero routes check `role`. Any authenticated user — including a self-registered
one — can call provider configuration, tenant settings, finance, and every
admin surface. Authentication is enforced; authorization does not exist.

### 3. Dependency vulnerabilities (high)

`next@16.2.9` carries 9 high-severity advisories, patched in `16.3.3`. Two are
directly relevant to this deployment:

- **SSRF in Server Actions on custom servers** — this app ships a custom
  `server.js`.
- **Unauthenticated disclosure of internal Server Function endpoints.**

Also `sharp <0.35.0` (libvips CVEs) and `xlsx` (prototype pollution + ReDoS,
**no fix available** — needs replacing, e.g. with `exceljs`).

### 4. No version control, tests, or CI (critical for any deployment)

`.git` exists but is empty. There is no history, no branches, no remote, and
therefore no rollback, no review, and no audit trail. Nothing gates a deploy:
no tests, no CI, no lint gate. ESLint still does not complete in a reasonable
window, so it is not a usable release check.

### 5. Schema is runtime DDL, not migrations

`initTables()` is 790 lines of `CREATE TABLE IF NOT EXISTS` invoked from
`getPool()` — schema creation runs on the first request of every cold start.
Timestamps are `VARCHAR(50)` rather than `DATETIME`. There is no migration
history, no rollback, and no way to alter a column safely.

### 6. Billing is disabled

`/api/billing/checkout` returns 501 by design. No revenue path exists: no
provider, no signed webhooks, no idempotency, no subscription reconciliation.

## High-priority issues

- **Session handling.** JWTs are returned in the JSON body and stored in
  `localStorage` (`crm_token`), readable by any XSS. 24-hour expiry, no
  refresh, no revocation, no logout-everywhere. HttpOnly cookies are the fix.
- **Error leakage.** 56 routes return raw `err.message` to the client,
  exposing SQL fragments, column names and connection details.
- **No input validation.** 3 of 95 routes validate a request schema.
- **Unbounded queries.** 35 routes run `SELECT *` with no `LIMIT` and no
  pagination — a table scan per request as data grows.
- **Rate limiting is in-memory.** `src/lib/rateLimit.ts` resets per instance
  and is bypassed by horizontal scaling. It also trusts `x-forwarded-for`
  without a trusted-proxy allowlist, so the limit is spoofable.
- **Long work inside request handlers.** `/api/growth/discovery/run` awaits a
  full discovery pipeline on a module-level engine instance, with
  `JOB-${Date.now()}` as the job id (collides under concurrency). This needs a
  durable queue before any multi-instance deploy.
- **Business data in `localStorage`.** 4 components (`CrmTasksBoard`,
  `CrmTeamPanel`) persist tasks and users to the browser only — they look
  functional but nothing is saved server-side.
- **Missing headers.** `next.config.ts` sets X-Frame-Options, nosniff,
  Referrer-Policy and the obsolete X-XSS-Protection, but no CSP, no HSTS, no
  Permissions-Policy.
- **API keys stored in plaintext** in `tenant_integrations`.

## Code health

243 `console.*` calls (no structured logging, no request correlation, no error
tracking), 719 explicit `any`, 255 TODO/mock/placeholder markers. There is no
healthcheck endpoint and no observability of any kind.

## Fixed in this pass

1. **`/api/settings/integrations` was unauthenticated and trusted a
   body-supplied `tenant_id`.** Any anonymous caller could overwrite the stored
   OpenAI / Google Maps / JustDial API keys of any tenant by naming its id.
   It now requires a valid token and derives the tenant from that token.
   The registration wizard caller was updated to persist the session before
   the call, since it previously ran before the token was stored.

## Closed since the July audit

Password hashing moved to salted scrypt with transparent legacy upgrade; auth
rate limiting added; `JWT_SECRET` made mandatory; the billing mock disabled;
`src/archive` removed; type safety restored (build no longer ignores errors).

## Recommended order

**Before deploying for one company**
1. `git init`, commit, push to a remote. Confirm `.env` stays ignored and
   rotate every credential in it — they have been sitting in an unversioned
   working directory.
2. `npm audit fix --force` to reach `next@16.3.3`; re-run build. Replace `xlsx`.
3. Stop returning `err.message` to clients.
4. Add HttpOnly cookie sessions; drop the `localStorage` token.
5. Add a smoke test suite + a CI workflow gating typecheck, build and tests.

**Before selling to a second customer**
6. Route every table through tenant-scoped repositories; delete direct
   `pool.query` from route handlers.
7. Add tenant-isolation integration tests that fail if org A can read org B.
8. Add a role/permission layer.
9. Replace runtime DDL with versioned migrations.
10. Move discovery/import to a durable queue.
11. Integrate a payment provider with signed webhooks and idempotency.
