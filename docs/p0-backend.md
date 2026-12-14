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

Never commit .env, production credentials, or the SQLite database file. The first Admin is provisioned by the trusted server process from environment configuration. Public registration creates Buyer accounts; Seller access requires an approved application, and public registration cannot create Admin accounts.

The Admin email is the value of GICOMM_ADMIN_EMAIL; when the account is first created, its password is the operator-chosen GICOMM_ADMIN_PASSWORD. No shared or default Admin credentials are provided. If that email already exists, bootstrap promotes the account without changing its existing password. For production, set both values in the backend host's secret environment settings instead of committing them.

## P0 API scope

- Authentication: register, sign in, sign out, current identity, password update endpoint.
- Authorization: server-side Buyer, Seller, and Admin checks.
- Profiles: private owner profile lookup and limited public creator display names. Signup onboarding preferences are stored separately and returned only through the authenticated owner/admin profile endpoint.
- Catalog: published product reads, category/type taxonomy, search/filter/sort query operations.
- Product detail: published listing lookup.
- Wishlist: guest saves are stored only in that browser for 30 days; signed-in saves use owner-scoped backend records. Guest records migrate to the account after sign-in and stay locally available if a migration request fails.
- Seller: own draft listing create/edit and submission for moderation.
- Admin: product/taxonomy management, moderation decisions, limited user directory, role downgrade guard, and audit events.
- Health: /api/health.

All query identifiers and columns are allowlisted by the server. SQL values are parameterized. Seller ownership, public product visibility, wishlist ownership, and Admin operations are enforced on the server, not by frontend visibility alone. Guest browser storage contains product IDs and timestamps only; it is not an authenticated or permanent backup.

## P0 exclusions

Checkout, payments, orders, purchase entitlements, private downloads, email delivery/password-recovery emails, and file uploads are not active. The frontend deliberately keeps file upload controls disabled. A successful product review publishes metadata only; it does not deliver a downloadable file.

## Storage and deployment notes

SQLite requires durable local storage. Run this version as a single Node.js service with a persistent disk mounted for DATABASE_PATH. A static-only deployment or an ephemeral serverless filesystem is not a supported production target for this SQLite configuration. Do not deploy the database file to a public static directory.

The in-memory request rate limiter is process-local. Before scaling to multiple instances or handling meaningful public traffic, add shared rate limiting, operational monitoring, backup/restore validation, email verification/recovery, file scanning and private object storage. A multi-instance deployment should move to a managed PostgreSQL backend behind the same platform boundary.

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
