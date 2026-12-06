# Gicomm P0 backend and frontend

## Runtime

P0 uses a same-origin Node.js application server. The server serves the HTML/CSS/ES-module frontend and exposes the /api endpoints used by the frontend.

- Runtime: Node.js 22 or newer.
- Database: SQLite through better-sqlite3.
- Database location: DATABASE_PATH, default ./data/gicomm.sqlite.
- Frontend provider boundary: js/core/platform.js.
- Active frontend adapter: js/adapters/api.js.
- Server entry point: server/index.js.
- Schema and bootstrap: server/db.js.

Supabase is not initialized, imported, or contacted by the active P0 runtime. Historical Supabase configuration and migrations are retained as future integration material only.

## Local start

1. Install Node.js 22 or newer.
2. Run npm install.
3. Copy .env.example to .env.
4. Set GICOMM_ADMIN_EMAIL and a unique GICOMM_ADMIN_PASSWORD of at least 12 characters.
5. Run npm run dev.
6. Open the local URL printed by the server (default http://localhost:3000).

Never commit .env, production credentials, or the SQLite database file. The first Admin is provisioned by the trusted server process from environment configuration. Public registration always creates Buyer accounts. Seller access requires a separate, reviewed onboarding process; Admin accounts are never publicly registerable.

## P0 API scope

- Authentication: register, sign in, sign out, current identity, password update endpoint.
- Demo access: a rate-limited sign-in route creates an isolated Buyer account, profile and seeded wishlist; demo accounts are visibly flagged and periodically cleaned up.
- Product license declarations: Seller/Administrator metadata supports standard and custom license labels with creator-provided terms. License changes pass through the same review workflow as other published metadata.
- Authorization: server-side Buyer, Seller, and Admin checks.
- Profiles: private owner profile lookup and limited public creator display names.
- Catalog: published product reads, category/type taxonomy, search/filter/sort query operations.
- Product detail: published listing lookup.
- Wishlist: owner-scoped saved products.
- Seller: own draft listing create/edit and submission for moderation.
- Admin: product/taxonomy management, moderation decisions, limited user directory, role downgrade guard, and audit events.
- Health: /api/health.

All query identifiers and columns are allowlisted by the server. SQL values are parameterized. Seller ownership, public product visibility, wishlist ownership, and Admin operations are enforced on the server, not by frontend visibility alone.

## P0 exclusions

Checkout, payments, orders, purchase entitlements, private downloads, email delivery/password-recovery emails, and product file uploads are not active. License labels are disclosure metadata only; they do not enforce legal rights or grant purchase/download entitlements. The frontend deliberately keeps file upload controls disabled. A successful product review publishes metadata only; it does not deliver a downloadable file.

## Storage and deployment notes

SQLite requires durable local storage. Run this version as a single Node.js service with a persistent disk mounted for DATABASE_PATH. A static-only deployment or an ephemeral serverless filesystem is not a supported production target for this SQLite configuration. Do not deploy the database file to a public static directory.

The in-memory request rate limiter is process-local. Before scaling to multiple instances or handling meaningful public traffic, add shared rate limiting, operational monitoring, backup/restore validation, email verification/recovery, file scanning and private object storage. A multi-instance deployment should move to a managed PostgreSQL backend behind the same platform boundary.

## Preview deployment requirements

A Vercel Preview is static-only until its own persistent Node backend is configured. Do not leave the Preview `/api/*` gateway without `GICOMM_BACKEND_URL` and `GICOMM_PROXY_SECRET`; Vercel returns `404 NOT_FOUND` when no backend route is available.

For a Preview environment, provision a separate single-instance Node service and persistent SQLite disk. Configure the matching Vercel Preview variables for the branch. On that backend, keep `GICOMM_PUBLIC_HOST=gicomm.vercel.app` for the trusted gateway header and set `GICOMM_ALLOWED_ORIGINS` to the exact HTTPS origin(s) that are approved to call it, separated by commas. For the stable branch alias, an example origin is `https://gicomm-git-work-p0-provider-neutral-zarr-devs-projects.vercel.app`. Never allow arbitrary wildcard origins and never point a Preview frontend at the Production database.

## Security model

- Session tokens are random, stored only as SHA-256 digests in SQLite, and sent in HttpOnly, SameSite=Lax cookies.
- Secure cookies and HSTS are enabled when NODE_ENV=production.
- Mutating requests validate the same-origin Origin header when present.
- Passwords are hashed with Node.js scrypt and a per-password random salt.
- Authentication routes have process-local attempt limits.
- Admin bootstrap is operator-controlled and the database has a unique one-Admin constraint.
- Public registration cannot assign Admin.
- Seller queries are constrained to the authenticated seller ID.
- Admin review decisions are audited and required rejection notes are enforced.

This is a P0 single-instance service, not a complete production commerce platform. Perform security review, persistent-volume backup testing, and browser end-to-end testing before public launch.


## Vercel production path

The Vercel Production path is documented in [vercel-production-runbook.md](./vercel-production-runbook.md). Vercel serves the storefront and proxies `/api/*` to a separate persistent Node.js backend. The SQLite database must stay on that backend's mounted persistent disk. Production API requests require the shared proxy secret and the fixed public host `gicomm.vercel.app`.

Do not run the SQLite server inside Vercel Functions or use `/tmp` as a database. Production build preflight blocks release until the HTTPS backend origin and 32-byte proxy secret exist in Vercel Production environment variables.
