# Gicomm Admin account bootstrap

The active P0 runtime provisions its single primary Admin from the trusted Node.js
backend environment. Public Signup never accepts an Admin role.

## Configure the account

1. Choose the Admin email and a unique password of at least 12 characters.
2. Set `GICOMM_ADMIN_EMAIL` and `GICOMM_ADMIN_PASSWORD` in the **persistent backend
   host's secret environment settings**. Do not put either value in source code,
   `.env.example`, browser JavaScript, GitHub, or this document.
3. Restart the backend so `server/db.js` can bootstrap the account in SQLite.
4. Sign in with that email and password, then open `/admin.html`.

The bootstrap creates a new Admin when the email is absent. If the email already
belongs to an account, startup promotes that account but deliberately does not
change its existing password; use its current password to sign in. The database
allows only one primary Admin. A second Admin bootstrap is rejected.

## Vercel Preview and Production

Vercel is a static frontend and API gateway, not the database host. The selected
Vercel environment must have `GICOMM_BACKEND_URL` and `GICOMM_PROXY_SECRET`
configured, and the backend must be a persistent Node.js service with durable
SQLite storage. For Preview, use a separate backend/database and set the Admin
variables there if Preview needs an Admin account. Do not connect a Preview
deployment to Production data for testing.

If the API health route `/api/health` returns 404, the Preview has no working API
connection; no Admin account can be created or authenticated there yet. Follow
the [Vercel production runbook](./vercel-production-runbook.md) to connect the
gateway to the backend.

## Supabase status

The Supabase migrations and `gicomm-admin` Edge Function are retained as future
integration material. They are not used by the active P0 runtime. Do not follow
Supabase App Metadata instructions for the current Node/SQLite deployment.
