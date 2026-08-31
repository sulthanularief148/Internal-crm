# Production Readiness Audit — 2026-07-10

## Scope and verification

- Inventory reviewed: 606 TypeScript/TSX source files, 90 active API routes, 10 application pages, 111 archived source files, configuration, database access, and authentication paths.
- `npx tsc --noEmit`: passes after excluding the non-production archive tree.
- `npm run build`: passes. The baseline build took 261 seconds, including 90 seconds for compilation; the redundant Babel configuration was removed so Next can use SWC on the next build.
- ESLint did not complete in the configured two-minute window and therefore is **not** a passing release check.

## Changes made

1. Removed `typescript.ignoreBuildErrors`, restoring production type safety.
2. Excluded `src/archive/**` from TypeScript and ESLint. This code remains on disk for recovery but is not a supported production implementation.
3. Added `.env.example` and made `JWT_SECRET` mandatory; removed the hard-coded JWT default and legacy administrator-token bypass.
4. Disabled the billing checkout mock. It previously updated subscription state without taking payment or verifying a webhook; it now returns HTTP 501 until a real provider is implemented.
5. Removed the redundant `.babelrc` that disabled Next SWC.

## Critical blockers (must close before public release)

1. **Tenant isolation is incomplete.** `src/app/api/growth/leads/route.ts`, `companies/route.ts`, and `company-intelligence/route.ts` authenticate a tenant but query unscoped `growth_*` tables. Many persistence helpers accept `tenantId` but omit it from writes or predicates. This can expose cross-organization data.
2. **Billing is intentionally disabled.** A real provider, price mapping, signed webhook handling, idempotency, and subscription-state reconciliation are required.
3. **Authentication is incomplete.** Login/registration use fast SHA-256 password hashing rather than a password KDF (Argon2id/bcrypt/scrypt), return bearer tokens to browser JavaScript, and have no rate limiting, account lockout, refresh-token rotation, or CSRF/session strategy.
4. **No test suite/CI workflow is present.** There are no verified unit, integration, API, or browser tests; no GitHub Actions or deployment configuration was found.
5. **The database schema is runtime DDL in `src/lib/db.ts`, not versioned migrations.** It has string timestamps, inconsistent tenant columns, missing demonstrated indexes/constraints, and no migration/rollback workflow.

## High-priority debt

- 304 TODO/FIXME/mock/placeholder markers, 309 console calls, and 820 explicit `any` usages were found across source.
- `src/archive` contains broken imports and duplicate legacy APIs/components; it caused the original TypeScript failure.
- API response shapes, validation, error handling, pagination, filtering, and authorization are inconsistent across routes.
- Discovery routes use process-local state and fire long-running work inside request handlers; this is unsuitable for multi-instance production deployment.

## Release decision

**Do not release publicly next week without closing the critical blockers.** The project now builds with type checking enforced, but a successful build is not evidence of safe multi-tenant behavior, payment correctness, or end-to-end feature completeness.

## Required release checklist

- [ ] Replace every unscoped query/write with repository methods that require tenant ID and add tenant-isolation integration tests.
- [ ] Implement versioned SQL migrations and remove runtime schema creation from request/build paths.
- [ ] Replace password hashing with Argon2id/bcrypt, add auth rate limits, secure HttpOnly cookies or a hardened token flow, and secret rotation.
- [ ] Integrate a payment provider with signed webhook verification and idempotent event handling.
- [ ] Add request schemas, uniform errors, pagination limits, and authorization policy checks to all routes.
- [ ] Move discovery/import jobs to durable queue workers with retries, limits, observability, and cancellation.
- [ ] Add CI gates for formatting, linting, type-check, tests, build, dependency/SAST scans, and migration validation.
- [ ] Add automated coverage for authentication, organization boundaries, billing webhooks, lead CRUD, and core growth workflows.
- [ ] Remove or separately preserve `src/archive` after confirming no business process depends on it.
