# Gicomm P0 provider-neutral architecture

## Goal

Build the first marketplace foundation without activating a backend vendor. The application must keep UI modules separate from authentication, database, storage, and privileged-function providers so a production backend can be introduced later without rewriting each page.

## Current runtime boundary

\`js/core/platform.js\` is the single provider-selection point. It currently selects \`js/adapters/local-demo.js\`. Pages import the platform boundary, not the Supabase SDK.

\`js/core/contracts.js\` documents the required provider surface. A future production adapter must preserve the application-facing behavior while enforcing server-side security.

## P0 domains

1. **Identity:** Buyer/Seller registration, sign-in, session read, sign-out, profile context.
2. **Authorization:** Buyer, Seller, and Admin experiences; public registration cannot create an Admin.
3. **Catalog:** published product list, category/type taxonomy, filters, search, sorting.
4. **Product detail:** only published products are visible to public visitors.
5. **Seller identity:** explicit Seller account type; Seller Studio creates seller-owned draft product records and submits drafts to the review queue.
6. **Admin foundation:** product create/edit/status, taxonomy management, user directory, role safety constraints.
7. **Security design:** provider isolation, no secret keys in browser code, production authorization requirements and test matrix.

## Local demo limitations

The active adapter is intentionally browser-only:

- Data lives in \`sessionStorage\` and is isolated to the current tab session.
- The seeded Admin account is public demo data.
- Client-side password hashing is only a demonstration convenience; it does not make browser authentication secure.
- Route checks and the demo role claim are not security boundaries.
- File upload, email recovery, payment, and downloads are disabled.
- Never enter real personal credentials or customer data.

This mode is unsuitable for production, public account creation, payments, or handling private files.

## Future Supabase adapter mapping

| Application concern | Planned Supabase responsibility |
|---|---|
| Identity and sessions | Supabase Auth |
| User profile | \`public.profiles\` |
| Public catalog | \`public.products\` filtered to published rows |
| Taxonomy | \`public.categories\`, \`public.product_types\`, \`public.product_type_categories\` |
| Wishlist | \`public.saved_products\` with owner-only RLS |
| Seller changes/moderation | \`public.product_revisions\` and trusted Admin operations |
| Product image and file metadata | \`public.product_assets\`, \`public.product_files\` |
| Binary assets | Private Storage buckets with short-lived authorized URLs |
| Privileged Admin operations | Edge Functions or an equivalent trusted server |

Supabase must not be imported into page modules. Provider configuration, SDK initialization, network calls, and error normalization belong inside the future adapter.

## Security requirements before production

- Enforce authorization on the server/database, not by hiding links or checking JavaScript role fields.
- Use trusted claims for Admin authorization; never derive Admin privileges from public signup fields or user-editable metadata.
- Enable and test RLS for every exposed table.
- Keep service-role/secret keys out of frontend code and Git.
- Enforce ownership, status transitions, slug uniqueness, and input constraints on trusted paths.
- Protect the sole/primary Admin bootstrap and audit all privileged operations.
- Add rate limits, email verification, password recovery, session revocation, abuse monitoring, and an incident/rollback plan.
- Validate actual file signatures and scan untrusted uploads before accepting public Seller files.

## Migration safety

The repository contains historical migrations 001–008 (including 004.1). Treat them as immutable. Before future integration, compare the actual live schema, grants, RLS policies, storage policies, and migration ledger. Add a new forward-only migration only when a specific schema gap is proven.

## P0 acceptance checklist

- [ ] Buyer registration and sign-in work in local demo mode.
- [ ] Seller registration creates Seller identity, not Admin.
- [ ] Signed-out visitors can browse only published products.
- [ ] Product detail rejects missing, invalid, unpublished, and unknown IDs.
- [ ] Wishlist requires a signed-in user.
- [ ] Dashboard requires a session.
- [ ] Seller can create a draft listing and submit it for Admin review.
- [ ] Admin UI requires the demo Admin identity and is clearly marked non-production.
- [ ] Admin can manage products and taxonomy in the demo adapter.
- [ ] Admin cannot promote a second Admin or change its own role.
- [ ] No active page imports or initializes the Supabase SDK; the dormant client file is absent from this branch.
- [ ] No checkout, payment, download, or file-upload workflow is advertised as active.
