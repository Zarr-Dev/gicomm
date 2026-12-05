# Gicomm — Vercel Production Runbook

## Target architecture

- **Vercel:** static storefront, custom domain, and same-origin `/api/*` gateway.
- **Backend:** one persistent Node.js service running `server/index.js`.
- **Database:** SQLite on a mounted persistent disk on that backend host.
- **Supabase:** not activated or required for this deployment path.

This keeps the existing P0 API and SQLite implementation intact. Do **not** run `server/index.js` as a Vercel Function and do not place the SQLite file in a Vercel Function's `/tmp` directory. Vercel Functions have a read-only filesystem apart from temporary scratch space; it is not durable database storage.

## 1. Deploy the backend to a persistent Node host

Use a Node.js 24 service with exactly one running instance for this SQLite P0 setup. Attach a persistent disk and set:

| Backend environment variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Provided by the host |
| `DATABASE_PATH` | Absolute path on mounted persistent disk, e.g. `/var/data/gicomm.sqlite` |
| `GICOMM_ADMIN_EMAIL` | Owner-controlled Admin email |
| `GICOMM_ADMIN_PASSWORD` | Unique password, at least 12 characters |
| `GICOMM_PUBLIC_HOST` | `gicomm.vercel.app` |
| `GICOMM_PROXY_SECRET` | Same 32-byte random hex secret configured in Vercel Production |

Generate one shared proxy secret on a trusted terminal, then store it directly in each provider's encrypted environment settings:

```bash
openssl rand -hex 32
```

Never commit the generated secret, paste it into GitHub, or place it in frontend JavaScript.

The service exposes `/healthz` for the hosting platform's health check. The public app's API health route remains `/api/health` and is reachable through Vercel's gateway.

## 2. Configure Vercel Production environment

Add these variables to the **Production** environment only:

| Vercel variable | Type | Value |
|---|---|---|
| `GICOMM_BACKEND_URL` | Plain | HTTPS origin of the persistent Node backend, without a path or trailing slash |
| `GICOMM_PROXY_SECRET` | Sensitive | The same generated secret stored on the backend |

Do not create a Preview variable pointing to the Production database. A future Preview environment should have its own isolated backend and database.

The Vercel route overwrites the incoming `x-gicomm-proxy-secret` header with the encrypted value. The backend validates it using a timing-safe comparison and checks the forwarded public host. Direct API calls to the backend are rejected in Production.

## 3. Production gate

The Vercel build command runs `npm run vercel:preflight`.

- Preview/local builds do not require production credentials.
- Production builds fail closed unless the backend URL is HTTPS, is an origin (no path/query), is not the Gicomm frontend itself, and the shared secret is at least 32 random bytes.
- No secret values are printed in build logs.

Vercel is configured to skip automatic deployments from `work/p0-provider-neutral`; the working branch will not consume more preview builds on every commit. The repository default branch is `main`. Production releases should be made from reviewed, tested code merged to `main`.

## 4. Release verification

Before merging to `main`:

1. Confirm the persistent disk is mounted and a backup/restore test has been completed.
2. Confirm the backend process is healthy at `/healthz`.
3. Confirm both Vercel Production variables exist; inspect names/targets only, never log decrypted values.
4. Confirm the backend and Vercel have the same proxy secret.
5. Confirm GitHub CI passes (`npm run check` and `npm test`).
6. Perform one Preview verification with an isolated backend/database if a full Preview is needed.
7. Merge to `main` and let the Git integration create the Production deployment once.

After deployment, verify:

- `https://gicomm.vercel.app/` returns the storefront.
- `https://gicomm.vercel.app/api/health` returns `status: ok` and `database: connected`.
- Registration, login, logout, Seller listing submission, Admin moderation, and wishlist flows pass.
- A direct request to the backend's `/api/health` without the proxy header is rejected.
- No API response is cached.

## 5. Current P0 limitations

SQLite mode is single-instance. Do not horizontally scale or run two server instances against separate local disks. Before multi-instance traffic, migrate the database and sessions/rate limiting to shared managed services.

Checkout, payments, purchase entitlements, private digital downloads, email verification/recovery, and file upload are not implemented in P0. Do not advertise those capabilities as available.

## 6. Current blockers

The Vercel project currently has no database/backend integration and no environment variables. The persistent Node backend hostname and matching proxy secret therefore still need to be provisioned. Until those are configured, the Vercel Production preflight intentionally blocks release. This is a safety gate, not a deployment failure to work around.