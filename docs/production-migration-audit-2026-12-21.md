# Gicomm Production Audit Checkpoint — 21 December 2026

## Purpose
This branch records the test-only assertion adjustments and the Production migration audit for the uploaded source snapshot `7b335dfb25f4241d9e6e0bb3e30d71eb0668ed83`. It does not change runtime application code, the live Supabase schema, Vercel project settings, or Production deployment configuration.

## Release status
**Not Production-ready.** The current system is a static frontend with a separately hosted custom Node.js HTTP backend and SQLite. It is not yet implemented as Vercel Functions backed by Supabase PostgreSQL.

## Findings
- `server/index.js` is a long-lived HTTP server and depends on startup-time database initialization, custom sessions/authentication, filesystem-backed media, and SQLite transactions. It must not be wrapped directly as a serverless function.
- `server/db.js` uses `better-sqlite3`; the Supabase browser adapter is read-only catalog access and does not replace the primary application database.
- `vercel.json` rewrites `/api/*` to an external `GICOMM_BACKEND_URL` and expects a proxy secret. This is not the selected Functions architecture.
- `render.yaml` still describes a persistent Render service and SQLite disk. Retire it only after the replacement and data rollback plan are verified.
- Production Supabase project `Gicomm Butterfly` (`ozuvawktzvfhofsmqrkg`) was reachable and reported `ACTIVE_HEALTHY`, PostgreSQL 17.11, 16 recorded migrations, 33 public tables, and RLS enabled on all enumerated public tables. The security advisor returned no lint entries at audit time.
- The ZIP contains nine migration SQL files (001–008, including 004.1), while the live migration ledger records seven later migrations 009–015. The exact seven files were not found on inspected GitHub `main` or `feat/admin-operations-buyer-dashboard` refs. Recover the authoritative files before changing or replaying migration history.
- Existing Supabase data/seeds and schema must be preserved. No schema mutation, migration, truncate, reset, or destructive query was run.
- SQLite and PostgreSQL schemas differ in identity, UUIDs, products, product detail JSON, sellers, orders, payments, reviews, messaging, audit metadata, money types, and status values. A field-by-field data map is mandatory.

## Test status
- `npm run check`: passed in the local audit environment.
- The final test run recorded 156 passing and 3 blocked/failing of 159. The remaining backend tests require `better-sqlite3`/SQLite API startup. Dependency installation could not complete because npm registry DNS resolution failed (`EAI_AGAIN`); these integration paths remain unverified.
- The two test-file changes in this branch only relax stale static assertions to accept the current Indonesian policy labels, current product-detail JSON fallback property names, and a numeric stylesheet cache-busting version. No runtime code was modified by those test changes.

## Vercel verification
Vercel project/deployment read calls returned HTTP 403 during the audit; the local environment had no Vercel CLI available. Therefore this checkpoint does not claim that a new Preview deployment exists or that a remote backend health check passed. After Vercel access is restored, verify deployment state, build logs, `/api/health`, and critical API smoke tests.

## Required next steps
1. Recover and verify the seven applied SQL migration files from the authoritative source archive/history.
2. Back up the current SQLite database and media from the existing host, then restore them into an isolated staging environment.
3. Design and validate a complete SQLite-to-PostgreSQL mapping, including legacy user identity and password reset/migration strategy.
4. Implement Supabase Auth, server-side role authorization, Vercel Function handlers, PostgreSQL transactions, and private Supabase Storage policies.
5. Test Buyer, Seller, Admin, catalog, reviews, messaging, digital delivery, payment idempotency, and RLS positive/negative cases in Preview.
6. Only cut over Production after restore testing, backend health, full regression, environment isolation, domain verification, and rollback readiness pass.

**No Production deploy or live database change is authorized by this audit checkpoint.**

## Post-upload Preview and backend health verification — 21 December 2026, 04:34 UTC

The audit checkpoint was pushed on `chore/production-audit-checkpoint-2026-12-21` and opened as draft PR #17 against `feat/admin-operations-buyer-dashboard`. The PR is intentionally not merged into `main`.

Vercel Git integration reported the Preview deployment as **Ready**:
- Preview URL: https://gicomm-git-chore-production-audit-che-194ba6-zarr-devs-projects.vercel.app
- `GET /`: HTTP 200; the static Gicomm storefront HTML was served successfully.
- `GET /api/health`: HTTP 404, Vercel `NOT_FOUND`; the backend's expected health JSON (`status: ok`, `service: gicomm-api`, `database: connected`) was not returned. Therefore the API backend is **not verified healthy or reachable through this Preview**. A successful static deployment is not an API health check.
- The Vercel account API returned 403 to direct deployment-management calls. The deployment status and Preview URL above were obtained from the Vercel GitHub integration status/comment.
- Supabase project `Gicomm Butterfly` returned `ACTIVE_HEALTHY`, PostgreSQL 17.11. A read-only `SELECT 1` returned `database_health = 1`; the database service itself is reachable.
- Local `npm run check` passed. The last full `npm test` run remains 156 passed / 3 blocked because local `better-sqlite3` installation could not complete.

**Current health verdict:** Vercel static Preview = ready; Supabase PostgreSQL = reachable; Gicomm API via Preview = failing/unavailable at `/api/health` (404). Do not call the backend healthy, and do not promote this checkpoint to Production. The API route/proxy and actual server-to-database integration must be repaired and tested before release.
