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
| `GICOMM_MEDIA_DIR` | Optional absolute path on persistent disk for uploaded campaign banner images |
| `GOOGLE_CLIENT_ID` | Optional Google OAuth 2.0 Web Client ID; required to activate Google Sign-In |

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

To make a Preview functional, provision that isolated backend first, then add
`GICOMM_BACKEND_URL` and `GICOMM_PROXY_SECRET` to the Vercel **Preview** environment.
Set the Admin bootstrap variables only on that Preview backend if an Admin is
needed for testing. Without this connection `/api/health` returns 404 and auth,
wishlist catalog data, and Admin tools are unavailable in Preview.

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
## 7. Campaign banners and Google Sign-In

- The SQLite backend seeds two plain SVG templates once: one `general` (Umum) and one `commercial` (Komersial).
- Admins can create, edit, activate/deactivate, reorder, replace the image, and delete banner records in Admin → Banner & Kampanye.
- Uploaded images accept JPEG, PNG, WebP, or AVIF up to 8 MB and are stored under `GICOMM_MEDIA_DIR/campaign-banners` on the same persistent disk. Back up this directory along with the SQLite database.
- The public carousel shows only the image. Banner type, target link, alt text, order and active state is stored separately.
- To enable Google Sign-In, create an OAuth 2.0 **Web application** client in Google Cloud Console and add `https://gicomm.vercel.app` (and any approved development origin) as an authorized JavaScript origin. Set `GOOGLE_CLIENT_ID` on the backend service. The backend verifies the Google ID token signature, issuer, audience, expiry, verified email and a one-time nonce before issuing a Gicomm session. No Google client secret belongs in browser code.
- Without `GOOGLE_CLIENT_ID`, the Google button remains disabled and explains that setup is incomplete; email/password login and signup remain available.


## 8. Authentication behavior and release verification

- `login.html` and `/login` provide sign-in; `signup.html` and `/signup` host the separate guided signup flow.
- Email/password signup creates a Buyer account, initializes the profile, and issues a seven-day HttpOnly session cookie. Seller access requires a separate application and Admin approval; Admin is never selectable through public signup.
- Login validates the stored password hash, updates last sign-in time, and issues a new session. Logout revokes the server-side session and clears the cookie.
- Session checks are performed through `/api/auth/me`. Password changes revoke existing sessions and require a fresh login.
- Password reset-by-email is not active in this phase because no transactional email provider has been configured. The UI surfaces that limitation rather than claiming that an email was sent.
- Google Sign-In is only active once a Google OAuth Web Client ID is configured on the backend and the correct JavaScript origins are allowlisted.
- When the API is behind Vercel, auth rate limiting uses the visitor IP forwarded by the trusted gateway; it must not group every visitor under the backend's TCP peer address.
