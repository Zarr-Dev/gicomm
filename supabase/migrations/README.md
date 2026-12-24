# Gicomm Supabase migrations

This directory is the source-controlled migration history for the **Gicomm Butterfly** Supabase project.

## Applied migration sequence

The live project currently records migrations through `016_product_file_document_formats` (`20261224113604`). The available source files in this branch are listed below.

| Version | Migration | Purpose |
|---|---|---|
| `20261031062441` | `001_gicomm_marketplace_foundation` | Profiles, taxonomy, products, signup profile trigger, baseline RLS |
| `20261031073252` | `002_rls_performance_and_policy_consolidation` | Policy consolidation and query/index optimization |
| `20261031073908` | `003_digital_product_storage_and_asset_management` | Private Storage buckets, asset/file metadata, Storage RLS |
| `20261031080257` | `004_user_seller_security_hardening` | Column-level profile update grants and privilege hardening |
| `20261031081454` | `004_1_complete_default_privilege_hardening` | Default table/sequence privilege hardening for `postgres` |
| `20261031081549` | `005_existing_public_table_acl_hardening` | Existing application table ACL hardening |
| `20261031084658` | `006_wishlist_and_product_revision_workflow` | Persistent wishlist and moderated product revisions |
| `20261031094156` | `007_product_revision_foreign_key_indexes` | Covering indexes for revision foreign keys |
| `20261110115231` | `008_single_admin_role_enforcement` | Private Auth trigger enforcing one primary Admin account |
| `20261215110619` | `009_commerce_communication_foundation` | Applied live; source SQL is not present in this branch |
| `20261215110644` | `010_policy_consolidation_and_fk_indexes` | Applied live; source SQL is not present in this branch |
| `20261215110656` | `011_review_requires_digital_fulfillment` | Applied live; source SQL is not present in this branch |
| `20261216111227` | `012_auth_profiles_and_storage` | Applied live; source SQL is not present in this branch |
| `20261216113724` | `013_p0_marketplace_admin_messaging_completion` | Applied live; source SQL is not present in this branch |
| `20261216114023` | `014_p0_rls_performance_and_privileges` | Applied live; source SQL is not present in this branch |
| `20261216114200` | `015_p0_rls_claim_cache` | Applied live; source SQL is not present in this branch |
| `20261224113604` | `016_product_file_document_formats` | Adds Word/Office, text, and additional media MIME types to the private product-files bucket |

## Integrity rules

1. Treat applied migrations as immutable historical records. Do not rewrite an applied migration to change schema behavior.
2. Migration versions `009` through `015` exist in the live migration registry, but their SQL files are not present in this branch. Recover those exact files from the authoritative deployment history before using this checkout to provision a fresh Supabase project; do not reconstruct or replay them from their names.
3. Add future schema changes as a new, timestamped migration after inspecting the live migration history.
4. Do not manually insert rows into `supabase_migrations.schema_migrations`.
5. Do not replay this history against the existing production project. Its migrations are already applied there.
6. Before applying migrations to any other environment, verify its migration history and schema first. Never reset or drop production data to make migration history appear aligned.
7. Keep secrets, service-role keys, database passwords, and production credentials out of this repository.

## Live-project caveats

- Migration `004_1` is intentionally retained with its actual applied version and name. Do not rename it for cosmetic consistency.
- The `postgres` default privileges were hardened by the recorded migrations. Default privileges owned by the internal `supabase_admin` role were not changed; do not claim that every possible object creator has identical defaults.
- Tables in `public` require explicit grants as well as RLS policies for Data API access. The wishlist and revision tables grant only the authenticated operations needed by their policies; `anon` receives no access.
- Private product downloads remain protected by the Storage policies from migration `003`. Buyer access is granted by the Gicomm backend only after a paid order is verified; the browser never receives a service-role or secret key.
- Migration `016` expands the private bucket's accepted file types while preserving its private setting and existing size limit. It does not change Storage RLS or grant public access.
- MIME metadata is not a substitute for server-side file-content validation. Seller upload validation still needs to inspect actual file contents before production delivery.
- The Your Product library reads only paid orders from the Gicomm commerce ledger and uses short-lived signed URLs for private files. The server-only `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` environment variable is required for Supabase metadata lookup and URL signing.
- Migration files are schema history, not proof that the frontend has been integrated or that Auth, browser sessions, uploads, and downloads have passed end-to-end tests.

## Verification performed

- The live migration registry reports versions `001` through `016`.
- The `product-files` bucket remains private, and its existing 524,288,000-byte limit is unchanged.
- The MIME allowlist was read back from the live Storage bucket after migration `016`.