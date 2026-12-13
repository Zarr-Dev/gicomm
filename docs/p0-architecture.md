# Gicomm backend and Supabase integration readiness

## Goal

Keep UI modules separate from authentication, database, storage, and privileged-function providers. The active P0 runtime uses the Node.js API and SQLite; Supabase can be introduced behind the same boundary without rewriting page modules.

## Active runtime

\`js/core/platform.js\` is the single provider-selection point. The current runtime selects \`js/adapters/api.js\`, which calls the same-origin Node.js API. The API uses SQLite and enforces authentication, ownership, and roles on the server. Page modules must continue to use the platform boundary.

\`js/core/contracts.js\` and the API adapter define the application-facing provider surface. The previous browser-only local-demo description is historical and does not describe the active runtime.

## Current domains

1. **Identity:** Buyer registration, interactive onboarding preferences and policy consent, sign-in, session read, sign-out, profile context.
2. **Authorization:** Buyer, Seller, and Admin experiences; public registration cannot create an Admin.
3. **Catalog:** published product list, category/type taxonomy, filters, search, sorting.
4. **Product detail:** only published products are visible to public visitors.
5. **Seller access:** Buyers apply for Seller access; Admin review controls promotion.
6. **Admin foundation:** product moderation, taxonomy, banner and policy settings, user directory, audit events, and single-Admin provisioning.
7. **Security:** the Node API owns authorization and data filtering; no service-role or secret key belongs in browser code.

## Current limitations

Checkout, payment, email recovery, private downloads, and product-file uploads are not active. The app needs the persistent SQLite volume and trusted proxy configuration described in \`p0-backend.md\` and \`vercel-production-runbook.md\`.

## Supabase integration plan

| Application concern | Planned Supabase responsibility |
|---|---|
| Identity and sessions | Supabase Auth |
| User profile | \`public.profiles\` |
| Signup interests and discovery source | Owner-only \`public.user_onboarding\` table with a forward-only migration |
| Public catalog | \`public.products\` filtered to published rows |
| Taxonomy | \`public.categories\`, \`public.product_types\`, \`public.product_type_categories\` |
| Wishlist | \`public.saved_products\` with owner-only RLS |
| Seller changes/moderation | \`public.product_revisions\` and trusted Admin operations |
| Product image and file metadata | \`public.product_assets\`, \`public.product_files\` |
| Binary assets | Private Storage buckets with short-lived authorized URLs |
| Privileged Admin operations | Edge Functions or an equivalent trusted server |

The existing \`config/supabase.js\` contains the project's URL and public publishable key; these are browser-visible identifiers, not service credentials. Supabase is not contacted by the active app. SQL files under \`supabase/migrations\` are an existing migration history, not an instruction to replay it.

When switching providers, implement and test the Supabase adapter behind \`js/core/platform.js\` and preserve the current port. Keep SDK initialization, config loading, network calls, and error normalization inside that adapter. Verify the live schema, migration ledger, grants, RLS, Storage policies, Auth callbacks, and edge functions first. Never apply the historical migrations to the existing project again; add only reviewed, forward-only migrations when a proven schema change is needed.

## Security requirements

- Enforce authorization on the server/database, not by hiding links or checking JavaScript role fields.
- Use trusted claims for Admin authorization; never derive Admin privileges from public signup fields or user-editable metadata.
- Enable and test RLS for every exposed table.
- Keep service-role/secret keys out of frontend code and Git.
- Enforce ownership, status transitions, slug uniqueness, and input constraints on trusted paths.
- Protect the sole/primary Admin bootstrap and audit all privileged operations.
- Configure and test rate limits, email verification, password recovery, session revocation, abuse monitoring, and an incident/rollback plan.
- Validate actual file signatures and scan untrusted uploads before accepting public Seller files.

## Migration safety

The repository contains historical migrations 001–008 (including 004.1). Treat them as immutable. Before future integration, compare the actual live schema, grants, RLS policies, storage policies, and migration ledger. Add a new forward-only migration only when a specific schema gap is proven.

## Verification checklist

- [ ] Buyer registration and sign-in use the trusted Node API.
- [ ] Registration stores only active favorite categories and an allow-listed discovery source with the account.
- [ ] Public registration cannot create an Admin.
- [ ] Signed-out visitors can browse only published products.
- [ ] Product detail rejects missing, invalid, unpublished, and unknown IDs.
- [ ] Wishlist requires a signed-in user.
- [ ] Dashboard requires a server-validated session.
- [ ] Seller application and Admin review enforce role transitions.
- [ ] Admin is provisioned only through operator-controlled configuration.
- [ ] Admin cannot promote a second Admin or change its own role.
- [ ] Supabase adapter is not active until the provider mapping and live policies are verified.
- [ ] No checkout, payment, download, or file-upload workflow is advertised as active.
