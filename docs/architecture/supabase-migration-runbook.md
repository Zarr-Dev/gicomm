# Gicomm Zero-Cost Backend Migration Runbook

**Status:** Planned / discovery in progress  
**Target data platform:** Supabase PostgreSQL, Auth, Storage  
**Target hosting candidate:** Cloudflare Workers + Pages (must pass runtime and plan/terms validation)  
**Safety rule:** No destructive Production migration until the release gates below pass.

## Migration principles

1. The Supabase project is the target system of record; existing Supabase data is not disposable.
2. No table is truncated, dropped, renamed, or rewritten as part of discovery.
3. SQLite remains the rollback source until cutover is complete and a retention window has elapsed.
4. Preserve primary identifiers wherever possible. Where IDs cannot be preserved (for example text banner IDs to UUID), maintain a deterministic old-to-new mapping table.
5. Never manufacture missing historical facts: purchase proof, review order item, conversation creator, accepted policy text, or missing revision category/type.
6. Secret credentials stay in deployment secret stores. Publishable keys may be used client-side only with RLS and least-privilege grants.
7. Every schema change is version-controlled as a reviewed migration file and tested before Production apply.
8. Do not claim zero-cost uptime/capacity guarantees. Enforce quotas and provide a clear degraded state when a free-tier limit is reached.

## Target topology

- Static frontend: Cloudflare Pages candidate.
- API: Cloudflare Workers Fetch handler.
- Identity: Supabase Auth.
- Relational data: Supabase PostgreSQL + RLS.
- Media: Supabase Storage; private buckets remain private.
- Realtime: Supabase Realtime only for features that need it and after authorization/load testing.
- Payments: Midtrans remains external; start with sandbox only. Store webhook state and event idempotency in PostgreSQL transactions.
- Observability: low-volume logs and health checks within free-tier limits; avoid logging tokens, private message bodies, or payment secrets.

## Phase gates

### Gate 0 — Source inventory and backups

- [ ] Obtain authorized read-only access to the actual SQLite file and media directory.
- [ ] Record SQLite table names, row counts, columns, indexes, foreign keys, triggers, and schema version.
- [ ] Record file object count, total bytes, MIME distribution, and SHA-256 hashes.
- [ ] Capture a private encrypted SQLite backup and a separate media backup.
- [ ] Export Supabase schema, migration history, RLS policies, bucket configuration, and relevant row counts.
- [ ] Compare the source data inventory with the target baseline in the audit document.
- [ ] Identify any live preview/production environment that still writes to SQLite.

**Exit criteria:** inventory is complete, backups are verified restorable, and no unknown writer remains.

### Gate 1 — Data model and contract design

- [ ] Approve the SQLite-to-Supabase mapping matrix.
- [ ] Resolve the Auth identity/password strategy.
- [ ] Resolve seller application history and seller-category mappings.
- [ ] Resolve legacy reviews with no order_item_id.
- [ ] Resolve normalized message attachments and per-view counters.
- [ ] Resolve payment webhook event idempotency.
- [ ] Resolve legacy policy acceptance text provenance.
- [ ] Resolve conversation created_by and soft-deleted message semantics.
- [ ] Define taxonomy alias strategy and stable slug rules.
- [ ] Define price units and timestamp/timezone conversion rules.
- [ ] Define import order and retry strategy.

**Exit criteria:** every SQLite table and column has an approved target, transform, archive, or documented non-migration reason.

### Gate 2 — Backend repository/adapters

- [ ] Introduce repository interfaces for users, profiles, products, wishlist, seller workflows, messages, orders, payments, admin settings, and audit.
- [ ] Move business logic away from inline `db.prepare()` calls.
- [ ] Implement a Supabase server client with secrets supplied only by environment bindings.
- [ ] Use request-scoped user JWTs when RLS should enforce ownership; reserve secret-key access for narrow server-owned jobs.
- [ ] Add explicit transaction/RPC functions for multi-row operations.
- [ ] Replace local rate-limit Map with a distributed or platform-supported approach.
- [ ] Replace Node synchronous crypto/file operations with compatible Web Crypto / Storage operations.
- [ ] Keep the existing API response shapes stable while adapters are swapped underneath.
- [ ] Do not silently fall back to demo mode for a real authenticated account or a failed production database request.

**Exit criteria:** all repository methods have unit/integration tests and the old and new adapters pass the same contract suite.

### Gate 3 — Schema extensions and RLS

- [ ] Create reviewed forward-only migrations for gaps identified in the audit.
- [ ] Keep RLS enabled on every exposed public table.
- [ ] Review each policy by role, command, owner condition, and update WITH CHECK.
- [ ] Never authorize based on user-editable user_metadata.
- [ ] Store role/permissions in a trusted source; verify the freshness and invalidation behavior of JWT claims.
- [ ] Test anon, buyer, seller, admin, non-owner, and disabled-account access.
- [ ] Review Storage policies for each bucket and each object path.
- [ ] Run Supabase security and performance advisors after changes.

**Exit criteria:** RLS tests pass for allowed and denied cases; no private bucket is public; no privilege key is shipped to a client.

### Gate 4 — Data copy and reconciliation

- [ ] Run a dry-run importer against a disposable test dataset first.
- [ ] Import parent rows before child rows in a fixed dependency order.
- [ ] Preserve UUIDs where safe; use explicit ID maps where not.
- [ ] Normalize timestamps to UTC without changing original instants.
- [ ] Convert JSON text only after strict parsing and schema validation.
- [ ] Keep original source IDs in a migration mapping/archive field.
- [ ] Copy media objects with checksum comparison; preserve private/public bucket intent.
- [ ] Use batch sizes with retry-safe upserts and a durable checkpoint.
- [ ] Compare per-table counts, unique IDs, foreign-key orphans, money totals, and aggregate hashes.
- [ ] Produce a reconciliation report before writing to any live target dataset.

**Exit criteria:** zero unexplained count differences, zero unresolved FK orphans, zero missing referenced media, and all sensitive workflows match.

### Gate 5 — Edge runtime and feature parity

- [ ] Convert Node HTTP routing into a portable Fetch handler.
- [ ] Remove runtime dependency on better-sqlite3.
- [ ] Remove local file writes and route all media operations through Supabase Storage.
- [ ] Convert synchronous transactions to PostgreSQL transactions / narrowly scoped RPCs.
- [ ] Rework Midtrans webhook signature verification using Web Crypto and durable idempotency.
- [ ] Rework Google OAuth callback/session handling for the selected origin and Supabase Auth.
- [ ] Rework the current Vercel gateway trust/preflight model for Workers.
- [ ] Validate static asset routing, SPA fallback, headers, cookies, CORS, and redirects.
- [ ] Validate Cloudflare free-tier terms and limits before calling the deployment zero-cost.

**Exit criteria:** no Node-only dependency remains in the deployed Worker path; runtime tests pass in local and preview environments.

### Gate 6 — Cutover and rollback

- [ ] Freeze writes briefly or use a documented change-capture/final-sync approach.
- [ ] Take final encrypted backup of SQLite and media.
- [ ] Run final incremental import and reconciliation.
- [ ] Switch application traffic to the new API only after all gates pass.
- [ ] Monitor error rate, database pool usage, storage usage, Auth failures, payment-webhook dedupe, and latency.
- [ ] Keep the previous API and SQLite backup available for rollback during an agreed observation window.
- [ ] Define rollback criteria and procedure before cutover.
- [ ] After the observation window, formally retire old SQLite writes only with a separate reviewed decision.

**Exit criteria:** feature parity proven, no data loss, healthy operations, and rollback path tested.

## Required tests

### Identity and access
- registration, email login, logout, session expiry, Google OAuth;
- user role cannot be self-elevated;
- buyer cannot access another buyer's library/orders;
- seller cannot edit another seller's products or files;
- admin actions are authenticated and recorded.

### Marketplace
- category and product-type filters;
- published/draft/pending-review/archived state transitions;
- slug uniqueness and taxonomy alias handling;
- product details, product assets, file metadata, and private downloads;
- wishlist add/remove and Your Product purchase-derived listing.

### Commerce
- order creation and immutable amount/currency snapshots;
- repeated webhook delivery does not duplicate events or regress a paid order;
- invalid signature, amount, currency, provider reference, and status transitions are rejected;
- purchased file access requires a paid/eligible order and correct owner.

### Messaging
- conversation participant authorization;
- blocking/reporting;
- attachment upload validation and private storage;
- once/twice/spoiler view modes and view-count enforcement;
- edit/delete behavior and unread/read state.

### Admin and operations
- campaign banner create/edit/reorder;
- seller application review;
- moderation actions and audit logs;
- platform setting updates and localization;
- health check, quota exhaustion, cold start, and graceful error handling.

## Zero-cost guardrails

- Do not provision paid Render services or persistent disks.
- Do not create Supabase paid branches or paid compute upgrades.
- Do not enable paid add-ons or billing upgrades as a workaround.
- Keep file sizes, egress, database usage, API calls, and logs below verified free-tier quotas.
- Disable real payment collection until legal, account, and operational requirements are met; sandbox only for tests.
- Verify provider ToS and commercial-use eligibility for each service before public commercial launch.


## Verified free-plan assumptions (checked 2026-12-25)

These quotas are reference limits, not a capacity or uptime guarantee. Recheck the provider pages before launch because limits and terms can change.

### Supabase Free

- $0/month while within Free plan limits.
- 500 MB database size per project.
- 1 GB file storage.
- 5 GB egress and 5 GB cached egress.
- 50,000 monthly active users included.
- Free projects may be paused after about one week of low activity.
- Automatic database backups and point-in-time recovery are not included in Free.

Official references: [Supabase pricing](https://supabase.com/pricing), [Free project pausing](https://supabase.com/docs/guides/platform/free-project-pausing).

### Cloudflare Workers Free / Pages

- Workers Free: 100,000 requests per day across Worker scripts in the account.
- CPU time: 10 ms per HTTP request; memory: 128 MB; subrequests: 50 per invocation.
- Pages static asset requests are free and unlimited when they do not invoke a Function.
- Pages Free: up to 500 builds/month, 20,000 files per site, and 25 MiB per static asset.
- Pages Functions count against the Workers request and CPU quota; route configuration must avoid invoking Functions for static assets.

Official references: [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/).

### Hosting eligibility and non-platform costs

Vercel Hobby is restricted to personal or non-commercial use under its current terms, so it is not the proposed Production host for a commercial marketplace. See [Vercel Terms of Service](https://vercel.com/legal/terms).

A zero-cost hosting configuration does not make every part of operating a marketplace free: a custom domain may require registration fees, payment providers may charge transaction fees, and free-tier quota exhaustion or a need for backups/availability may require paid capacity. Do not enable spending or paid upgrades automatically.

## Rollback rule

A failed migration is rolled back by switching application traffic back to the previous backend and restoring from the verified private backup if necessary. Never attempt rollback by dropping target tables or blindly reversing migrations on a database that may have accepted writes. If the new system has accepted writes, first reconcile/export those writes before restoring the old writer.
