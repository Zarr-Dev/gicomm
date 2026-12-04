# Gicomm

> **Discover. Trade. Grow.**

Gicomm is a digital-first marketplace for applications, e-books, games, films, courses, and creative digital assets. The storefront is designed to open directly on a product-discovery experience, while the Admin Control Center provides no-code operations for the catalog and moderation.

This repository is an early marketplace implementation, not yet a complete production commerce service. Orders, checkout, and payment processing remain intentionally deferred.

## Quick start

- No build tools required: HTML, CSS, and native JavaScript ES modules.
- Use a local web server (for example, `python -m http.server 8000`).
- Open `http://localhost:8000`.

## Project structure

```text
index.html                         Marketplace-first storefront
login.html                         Supabase email authentication
dashboard.html                     Authenticated customer dashboard
product.html                        Live product detail page
admin.html                          Admin Control Center
css/style.css                      Storefront, account, and admin styles
js/components/storage.js            Local theme preference helpers
js/components/ui.js                 Shared UI helpers
js/data/products.js                 Legacy demo dataset (not used by live storefront)
js/lib/supabase.js                  Pinned Supabase JS 2.118.0 browser client
js/lib/auth.js                      Session, profile, and Admin guards
js/pages/auth.js                    Sign-up, sign-in, and password recovery
js/pages/marketplace.js             Live catalog, category filters, wishlist
js/pages/product.js                 Live product detail and wishlist page
js/pages/dashboard.js               Authenticated account dashboard
js/pages/admin.js                   Product, taxonomy, moderation, and user UI
config/supabase.js                  Public project URL and publishable key
config/supabase.example.js          Safe configuration template
supabase/migrations/                Immutable applied migrations 001–008
supabase/functions/gicomm-admin/   Trusted Admin user-management function
docs/backend-implementation.md      Architecture, role bootstrap, and roadmap
```

## Storefront

- Marketplace-first layout with search and dynamic category filters.
- Public catalog reads only products with `status = 'published'`.
- Product cards link to a full product-detail page that reads the published listing from PostgreSQL; cover images use time-limited signed URLs from the private `product-assets` bucket.
- Signed-in users can save/remove published products through `saved_products`.
- When the database has no published products, the page displays an honest empty state rather than fake listings.
- No checkout or payment action is exposed yet.

## Admin Control Center

Open `admin.html` after signing in with an account that has trusted `app_metadata.role = 'admin'`.

Admin features implemented in the branch:
- Overview counts for products, published listings, review queue, and active categories.
- Product creation/editing, draft/publish/archive status, cover image upload, and primary digital file upload.
- Category and product-type creation and activation controls.
- Product-type/category mapping management.
- Approval/rejection of seller product revisions with a required rejection note.
- User directory and safe cleanup of any legacy duplicate Admin accounts through a server-side Edge Function.

Admin permissions are enforced twice:
1. Browser route guard checks `user.app_metadata.role`.
2. Database RLS and the `gicomm-admin` Edge Function authorize against trusted Auth `app_metadata`, never user-editable `user_metadata`.

The Edge Function never promotes a second Admin. Migration 008 adds a database trigger that blocks a second Admin at the Auth table, and prevents deleting or demoting the only Admin. The function returns a limited user directory and does not expose passwords or private metadata.

### Initial Admin provisioning

The first Admin must be provisioned by the project owner through the Supabase SQL Editor after the intended account has registered and confirmed its email. Replace the placeholder with the exact account email:

```sql
UPDATE auth.users
SET raw_app_meta_data =
  COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin')
WHERE lower(email) = lower('ADMIN_EMAIL_HERE')
  AND email_confirmed_at IS NOT NULL
RETURNING id, email, raw_app_meta_data ->> 'role' AS assigned_role;
```

Run this once for the first trusted Admin only. Do not write the role to `raw_user_meta_data` or let a browser form set it. The account should sign out and sign in again after provisioning so its session receives the new claim. Additional Admin promotions are blocked; the current sole Admin cannot be demoted or deleted through the application.

## Supabase architecture

- Supabase Auth: email/password identity and sessions.
- PostgreSQL: products, profiles, taxonomy, saved products, revisions, and asset metadata.
- RLS: row-level access controls for public visitors, users, sellers, and Admins.
- Supabase Storage: private `product-assets` (10 MB) and `product-files` (500 MB) buckets.
- Supabase Edge Functions: trusted user-role management.
- Vercel: static frontend hosting.

Only the Supabase publishable key is used in browser code. Secret/service-role credentials must remain in trusted server environments and must never be committed to the repository.

## Current implementation status

| Capability | Status |
|---|---|
| Supabase email/password Auth | Frontend implemented; live verification blocked while the linked Supabase project is INACTIVE |
| Authenticated dashboard guard | Implemented; live session verification pending backend reactivation |
| Full product detail page | Implemented on main |
| Marketplace-first storefront | Implemented on main |
| Live published product catalog | Implemented on main; catalog was empty at the last recorded data audit |
| Persistent wishlist | Implemented on main; connected to storefront and account dashboard |
| Admin Control Center | Implemented on main; live operations pending backend reactivation |
| Admin user-role Edge Function | Source and deployment recorded; live verification pending backend reactivation; first Admin bootstrap pending |
| Product image/file upload | Implemented in Admin UI; end-to-end tests pending |
| Product revision moderation | Implemented in Admin UI; end-to-end tests pending |
| Orders, checkout, payments | Deferred |
| Malware/file-signature scanning | Not implemented; required before accepting untrusted public seller uploads |
| Production E2E and security tests | Pending |

### Runtime dependency status — 2026-12-04

The linked Supabase project **Gicomm Butterfly** currently reports `INACTIVE`. Frontend features and database policies are present in the repository, but live Auth, catalog, Storage, Admin, and end-to-end behavior must not be described as operational until the project is active again and the test suite is rerun.

## Migration integrity

Migrations 001–008 (including historical 004.1) are applied and verified. All applied migrations are immutable: do not edit, rename, delete, or replay them. Migration 008 adds a database-level guard for the single primary Admin.

## Roadmap

1. Finish storefront/Admin preview tests and provision the first Admin.
2. Verify catalog, wishlist, product uploads, and moderation against live RLS/Storage.
3. Add seller-facing product submission and revision flows.
4. Design persistent cart, order lifecycle, and purchase entitlements.
5. Add trusted payment integration only after order flows are stable.
6. Complete file scanning, authorization tests, observability, deployment, and rollback checks.
