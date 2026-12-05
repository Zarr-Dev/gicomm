# Gicomm

> **Discover. Trade. Grow.**

Gicomm is a digital-first marketplace for applications, e-books, games, films, courses, and creative digital assets.

## Current development mode: P0 local foundation

This branch focuses on the P0 marketplace foundation while keeping the application independent from Supabase at runtime.

- Native HTML, CSS, and JavaScript ES modules; no build tools required.
- Provider selection is centralized in \`js/core/platform.js\`.
- The active development adapter is \`js/adapters/local-demo.js\`.
- Demo data and demo accounts are held in \`sessionStorage\` for the current browser tab.
- No Supabase SDK file is included in the active P0 branch, and no Supabase network calls are made.
- Product checkout, payments, downloads, and persistent file storage are not enabled.

### Important security notice

The local adapter is for UI development and flow testing only. Its authentication and role checks run in the browser and are **not production security boundaries**. Do not use real personal credentials, real customer data, or deploy this mode as a production marketplace. Production requires a trusted backend adapter, server-enforced authorization, database row-level security, and audited administrative operations.

Demo Admin:
- Email: \`admin@gicomm.local\`
- Password: \`DemoAdmin!2026\`

Create ordinary Buyer or Seller demo accounts through the registration page. Selecting “Mulai berjualan” opens the Seller registration flow. Admin role is never selectable in public registration.

## Quick start

Run a local web server from the repository root, for example:

\`\`\`bash
python -m http.server 8000
\`\`\`

Open \`http://localhost:8000\`.

## P0 scope

| Domain | Development focus |
|---|---|
| Identity | Registration, sign-in, sign-out, session context |
| Authorization | Buyer, Seller, Admin route visibility and role-aware UI |
| Profiles | Display name and account profile model |
| Product catalog | Published product reads, category filtering, search, sort |
| Product detail | Published product detail and seller/category/type context |
| Seller foundation | Explicit Seller registration, seller identity, draft listing creation, and review submission |
| Admin foundation | Product CRUD/status, category/type taxonomy, mappings, user directory |
| Security preparation | Provider boundary, trusted-role requirements, input validation, deny-by-default production checklist |

The local adapter intentionally has no real email delivery, secure remote sessions, server authorization, persistent shared catalog, or file upload. Those require a trusted backend.

## Provider architecture

- \`js/core/contracts.js\`: application-facing provider contract and security constraints.
- \`js/core/platform.js\`: the only provider selection point imported by page modules.
- \`js/adapters/local-demo.js\`: browser-only development adapter.
- \`config/supabase.js\`, \`supabase/migrations/\`, and historical backend documentation are retained as integration preparation. They are not activated by this branch.

When Supabase is introduced later, implement the production adapter behind the same platform boundary. Page modules should not import Supabase SDKs or read provider credentials directly.

## Future Supabase mapping

The existing schema history provides a starting point for mapping the P0 domain:

- Auth identity: Supabase Auth users.
- Profile: \`profiles\`.
- Catalog: \`products\`.
- Taxonomy: \`categories\`, \`product_types\`, \`product_type_categories\`.
- Wishlist: \`saved_products\`.
- Admin moderation preparation: \`product_revisions\`.
- Digital assets: private \`product-assets\` and \`product-files\` buckets, only after trusted upload validation is implemented.

Migrations 001–008 (including historical 004.1) are immutable historical records. Do not edit, rename, replay, or apply them blindly. Inspect the live schema and migration history before preparing any future migration.

## Deferred beyond P0

Orders, checkout, payment processing, purchase entitlements, customer downloads, refunds, seller payouts, file-signature validation, malware scanning, and production observability remain out of scope until the trusted backend and security model are ready.

## Production exit criteria

1. Replace the local adapter with a trusted backend adapter.
2. Enforce role checks server-side; never trust browser state or user-editable metadata.
3. Enable RLS on every exposed table and test anon, owner, other-user, Seller, and Admin access.
4. Provision the first Admin through a controlled owner-only process; prevent public Admin self-assignment.
5. Move privileged operations to server-side functions and audit sensitive changes.
6. Add real email verification, password recovery, session revocation, rate limiting, and abuse controls.
7. Complete browser E2E, authorization, storage, and deployment rollback tests.
