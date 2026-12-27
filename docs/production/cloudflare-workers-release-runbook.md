# Gicomm Production Release Runbook — 2026-12-26

## Current release topology

- Frontend: static HTML, CSS, and JavaScript served by Cloudflare Workers Static Assets.
- API: Supabase Edge Function `gicomm-api`.
- Database: Supabase PostgreSQL project `ozuvawktzvfhofsmqrkg`.
- Identity: Supabase Auth only.
- Storage: private Supabase Storage buckets for chat attachments and product files; public assets remain separated by bucket policy.
- Vercel is Preview/validation only. Vercel Hobby is not the commercial Production target for Gicomm.

## Verified release gates

The GitHub workflow `.github/workflows/cloudflare-workers.yml` performs:

1. Node.js 22 install with `npm ci`.
2. `npm run check`.
3. `npm run test:production`.
4. `npm run build:cloudflare`.
5. The full legacy UI test suite is also executed and reported separately because the selected UI baseline already contains 32 reproducible failures. This is not represented as a passing full suite.
6. Cloudflare deployment runs only when its account credentials are present.

## Configure Cloudflare GitHub Actions credentials

In the GitHub repository:

1. Open **Settings → Secrets and variables → Actions**.
2. Under **Secrets**, add `CLOUDFLARE_API_TOKEN`. Create a token in Cloudflare with the minimum Workers Scripts edit/deploy permissions for the target account. Do not commit it, put it in `.env.example`, or paste it into a chat.
3. Under **Variables**, add `CLOUDFLARE_ACCOUNT_ID` with the target Cloudflare account ID.
4. Ensure the account has the `workers.dev` subdomain enabled for the initial preview host.

For any account ownership, eligibility, or billing step that requires an adult, have a parent/guardian or account owner complete that step. No paid upgrade is required by this workflow.

## Preview deployment

After the two Actions values are configured, push a new commit to:
`release/production-supabase-mainline-2026-12-26`

The workflow will build and deploy a Worker named:
`gicomm-marketplace-preview`

Verify:
- The Worker root returns the Gicomm storefront.
- `/api/health` returns JSON with `status=ok`, `service=gicomm-api`, and `database=connected`.
- API requests preserve the browser's Supabase Auth Bearer token and publishable `apikey`.
- No secret/service-role key is exposed in browser source or responses.

## Production deployment

Production is deliberately gated to a manual dispatch from `main`:

1. Merge the reviewed PR into `main` after GitHub branch checks and code review.
2. Open **Actions → Gicomm Cloudflare Workers → Run workflow**.
3. Select branch `main`.
4. Choose `production`.
5. Review the Actions run and confirm the Worker `gicomm-marketplace` deployment becomes successful.
6. Configure the intended Production domain in Cloudflare DNS/Worker routes only after the Worker and API checks pass.

The PR alone does not deploy Production. The Production job does not run from the release branch.

## Supabase Auth configuration checklist

Before enabling public signup:
- Set the Auth Site URL to the Production origin.
- Add exact allowed redirect URLs for login/signup return and password recovery.
- Configure and test the Google OAuth provider in Supabase Auth.
- Verify email confirmation and reset-password delivery.
- Confirm the trigger records the exact current Terms and Privacy versions and text.
- Confirm Buyer role is assigned by trusted database logic; users cannot set privileged roles through user metadata.

## Feature gates that remain intentionally closed

Do not set these flags to enabled without the actual approved configuration:
- Buyer registration remains closed until non-draft Terms and Privacy text and versions are approved.
- Seller applications remain closed until the seller policy is approved and non-draft.
- Checkout remains disabled until a payment provider, webhook signature verification, idempotency, refunds/disputes, and digital delivery have passed end-to-end tests.
- Private product file access remains blocked until digital delivery is explicitly enabled after fulfillment verification.

## Rollback

- Keep the previously active Worker/deployment intact until the new Worker and API tests pass.
- If a release fails, route the Production domain back to the previous known-good Worker deployment using Cloudflare's version/route controls.
- Do not delete Supabase migrations, Storage objects, or user identities as part of rollback.
- Keep the Supabase project as the single source of truth for identities and marketplace records.

## Current blocker

Cloudflare Actions credentials are not configured yet. Until `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are present, the workflow reports that Cloudflare deployment is skipped; it does not fake a successful deployment.
