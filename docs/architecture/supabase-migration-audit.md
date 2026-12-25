# Gicomm Backend Migration Audit: SQLite to Supabase

**Status:** Discovery baseline — no production schema or data changed  
**Audited:** 2026-12-25  
**Working branch:** `feat/supabase-backend-migration`  
**Base:** `feat/feed-category-quicklinks-type-scale-2026-12-23`

## Executive summary

Gicomm's current Node backend still uses SQLite through `better-sqlite3` as its primary operational store. The frontend already has a same-origin API adapter and a separate read-only Supabase public-catalog adapter. The Supabase project contains a substantial PostgreSQL schema and private/public Storage buckets, but the backend has not yet been migrated to use PostgreSQL as its system of record.

The selected target is **Supabase PostgreSQL + Supabase Auth + Supabase Storage**, with a zero-platform-spend deployment target. The likely compute target is Cloudflare Workers and the likely static frontend target is Cloudflare Pages, subject to current plan terms, limits, and a runtime-compatibility spike. This is an architectural target, not a claim that Gicomm is already production-ready on those services.

## Verified repository facts

- Runtime engine: Node.js 22.x.
- Start command: `node --env-file-if-exists=.env server/index.js`.
- Current database dependency: `better-sqlite3` 13.2.0.
- The checked package manifest does not currently declare `@supabase/supabase-js`.
- `server/db.js` creates the SQLite schema and seeds the active 12-category / 7-product-type taxonomy.
- `server/index.js` uses Node HTTP, synchronous SQLite statements/transactions, Node crypto, and local filesystem operations.
- `js/adapters/api.js` sends authenticated application operations to the same-origin Node API. It routes selected published catalog reads to `js/adapters/supabase-public.js`.
- The public catalog adapter uses a publishable key and is intentionally read-only; it must remain governed by RLS.
- Product-file metadata and signed URLs are currently requested from the Node backend using a server-side Supabase secret key.
- The Node backend also holds account sessions, moderation, messaging, local media, commerce-order state, and Midtrans webhook processing.

## Verified Supabase project facts

Project: Gicomm Butterfly (project ref `ozuvawktzvfhofsmqrkg`).

- 16 database migrations are recorded, through `016_product_file_document_formats`.
- 36 tables exist in the public schema and all 36 have Row Level Security enabled.
- Security and health advisors returned no lints at audit time.
- Performance advisor reported 53 unused-index informational findings. Do not drop those indexes based only on this snapshot.
- Six Storage buckets exist: `avatars`, `campaign-banners`, `chat-attachments`, `product-assets`, `product-files`, and `seller-branding`.
- The Storage objects query returned no rows at audit time.
- `auth.users`, `profiles`, `products`, `orders`, `messages`, and `seller_profiles` each returned zero rows in the queried project.
- `campaign_banners` returned 2 rows and `app_meta` returned 11 rows.
- The current taxonomy contains 21 category records (12 active, 9 inactive) and 13 product-type records (7 active, 6 inactive). The inactive records appear to be legacy taxonomy aliases. Preserve them until references and frontend compatibility are proven safe.

These are point-in-time checks of the connected Supabase project. They do **not** establish how many records or files exist in any local, preview, or previously deployed SQLite database.

## Critical access and deployment constraints

1. SQLite is not a suitable writable primary store inside a typical stateless edge runtime. The migration must remove all runtime dependence on `better-sqlite3`.
2. The current backend uses `node:http`, synchronous transactions, filesystem reads/writes, and Node-specific crypto. This requires an intentional adapter/refactor for a Worker Fetch runtime; it is not a configuration-only deployment.
3. The current SQLite sessions cannot be copied as live Supabase Auth sessions. Existing session hashes are not Supabase-issued sessions. Users will need to authenticate again after cutover.
4. SQLite passwords use a custom scrypt format. Do not copy those hashes into Supabase Auth or assume they are compatible. Decide between a controlled just-in-time credential migration and a password-reset flow.
5. The SQLite `users.role` is currently the source of buyer/seller/admin authorization. Supabase RLS needs a trusted server-controlled authorization claim or a protected role lookup; user-editable metadata must never grant admin or seller privileges.
6. The current Render Blueprint requests a Starter service and a persistent disk. It is not a zero-cost deployment configuration.
7. The checked Render Blueprint declares Supabase URL and publishable key but not the server-only Supabase secret expected by private product-file metadata and signing functions. Those private-storage routes remain unconfigured until a secret is supplied securely to the backend runtime.
8. The current Vercel Hobby terms restrict use to personal or non-commercial use. Do not use Hobby as the production host for a commercial marketplace without a plan/terms change.
9. The production preflight/gateway currently assumes a trusted Node backend behind Vercel. It must be redesigned for the selected hosting topology before the old proxy-secret contract is removed.
10. No Supabase secret/service-role credential may be embedded in browser code, committed to Git, or returned by an API.

## SQLite-to-Supabase mapping matrix

| SQLite source | Supabase target | Migration treatment / unresolved issue |
|---|---|---|
| users | auth.users + public.profiles | Identity migration; preserve UUIDs only after confirming Auth import path. Map role to trusted app metadata or protected role table. Scrypt hashes and Google subject require explicit strategy. |
| profiles | public.profiles | Mostly direct; compare nullable username, display_name defaults, and avatar path semantics. |
| user_onboarding | public.user_onboarding | Convert favorite_categories_json text to JSONB; user_id must map to auth.users.id. |
| categories | public.categories | Match by stable slug, not display name. Keep inactive legacy aliases until references are resolved. |
| product_types | public.product_types | Match by stable slug; retain legacy/inactive entries until compatibility tests pass. |
| product_type_categories | public.product_type_categories | Reconcile by canonical type/category UUIDs or slug mapping. |
| products | public.products | Mostly direct, but verify UUIDs, status vocabulary, seller identity, type/category mapping, slug uniqueness, and price units. SQLite price is integer; PostgreSQL price is numeric. Never rescale without proving source units. |
| saved_products | public.saved_products | Validate product and user foreign keys; check overlap with saved_catalog_products before merging. |
| saved_catalog_products | public.saved_products (candidate) | Not a drop-in mapping: catalog product IDs may not reference public.products today. Do not import until product identity/FK model is settled. |
| profile_follows | public.profile_follows | Mostly direct after user UUID mapping; verify followee identity/FK and case semantics. |
| product_likes | public.product_likes | Mostly direct after user/product identity mapping. |
| product_comments | public.product_comments | Mostly direct; compare moderation status vocabulary and constraints. |
| commerce_orders | public.orders + public.order_items + public.payment_transactions | Split one SQLite order record into order and line item; preserve amount, currency, provider reference, payment state, and timestamps. Validate all status mappings. |
| commerce_payment_events | New payment-event/idempotency table (recommended) | Existing target payment_transactions does not by itself prove preservation of unique provider-event keys and payload fingerprints. Keep webhook idempotency semantics. |
| product_assets | public.product_assets + Storage | Metadata can map; confirm asset_path becomes a bucket/object path and object is actually migrated. |
| product_details | public.product_details | Convert *_json text columns to JSONB arrays; preserve all detail fields and defaults. |
| product_reviews | public.reviews (not direct) | Target requires order_item_id and buyer_id; SQLite review rows do not contain order_item_id or purchase proof. Do not fabricate verified-purchase links. Use a legacy-review path or explicit schema extension. |
| product_files | public.product_files + private product-files bucket | Metadata is close to direct. Copy objects, compare byte size/hash/MIME type, and retain private signed-download checks. |
| product_revisions | public.product_revisions | Target requires proposed_product_type_id and proposed_category_id; SQLite revision rows do not store these proposed fields. Extend schema or preserve as legacy revisions without inventing values. |
| sessions | Supabase Auth sessions | Do not transplant session hashes. Require fresh login/re-authentication; preserve session expiry semantics through Auth configuration. |
| campaign_banners | public.campaign_banners + campaign-banners bucket | Target has UUID IDs and additional template/audit columns; SQLite uses text IDs and may contain seeded template IDs. Build deterministic ID mapping and update references. |
| app_meta | public.app_meta | Mostly direct key/value mapping. Validate key namespace and platform-control JSON compatibility. |
| policy_acceptances | public.policy_acceptances | Target requires accepted_text; SQLite only stores policy key/version/time. Do not invent historical accepted text. Add an explicit legacy provenance representation or retain a separate archive. |
| seller_applications | public.seller_profiles + public.seller_profile_categories | Target is keyed by user_id and represents a seller profile/application. SQLite has independent application IDs and can retain multiple rejected applications. Preserve application history in a separate history table if needed. |
| admin_audit_log | public.admin_audit_log | Convert detail_json to JSONB; preserve actor identity, action, target, and event timestamps. |
| admin_analytics_snapshots | public.admin_analytics_snapshots | Convert snapshot_json to JSONB; preserve creator, range, and snapshot values. |
| conversations | public.conversations | Target requires created_by; SQLite source does not explicitly store conversation creator. Do not infer it without a reliable event source. |
| conversation_members | public.conversation_reads (partial) + possible membership extension | Target read-state table does not fully represent joined_at/member membership semantics. Target conversations infer two participants; compare archived/read state carefully. |
| messages | public.messages | Target has attachment_path but lacks SQLite deleted_at. Preserve soft-delete semantics with an explicit target column or separate tombstone. |
| message_blocks | public.message_blocks | Mostly direct after identity mapping. |
| message_reports | public.message_reports | Map reason/detail and add/retain moderation status fields; compare target allowed values. |
| message_attachments | New normalized public.message_attachments + private chat-attachments bucket | Target messages.attachment_path is not equivalent to multiple attachments with view_mode. Keep one/twice/spoiler/full access behavior. |
| message_attachment_views | New public.message_attachment_views (recommended) | Preserve per-user view counts for one-time/two-time attachment behavior. |

## High-risk schema mismatches requiring explicit decisions

- **Auth identity and sessions:** SQLite users/sessions cannot simply be inserted into public.profiles. The Auth user record must exist first, and all dependent foreign keys must map to that UUID.
- **Seller application history:** SQLite application IDs/history do not fit the current one-row-per-user seller_profiles model without an archive/history table.
- **Reviews:** the target verified-review relationship requires an order item; historic rows may not be provable.
- **Messaging attachments:** the current target message attachment_path field cannot represent the existing normalized attachment and view-count model.
- **Payment events:** webhook deduplication keys and transaction fingerprints must survive the move.
- **Conversations:** required created_by has no unambiguous SQLite source field.
- **Policy acceptance text:** historical accepted text is absent from SQLite.
- **Campaign/template IDs:** SQLite text IDs are not UUIDs, while the target ID is UUID.
- **Category/type aliases:** the target has inactive historical entries; deletion or re-seeding could break persisted product references.
- **Filesystem media:** every referenced object must be inventoried and copied; changing database URLs alone is insufficient.

## Explicit non-goals in this audit commit

- No production SQL was applied.
- No Supabase tables, policies, buckets, or objects were modified.
- No user, product, order, message, or media rows were imported.
- No SQLite table or file was deleted.
- No secrets or database passwords were added to the repository.
- No production deployment or DNS cutover was attempted.

## Next audit input required

To complete the source-side inventory, run a read-only export from the actual SQLite database used by the current environment. The export must contain table names, row counts, column metadata, indexes, foreign keys, and media-directory file inventory. It must not contain password hashes, session tokens, private message contents, payment secrets, or raw file data. Keep any full database backup private and encrypted.
