# Supabase Auth Primary Cutover — Phase 1 Audit

Status: **Audit and implementation plan only. No production schema or authentication behavior changed in this phase.**

Branch: `feat/supabase-auth-primary-cutover`  
Base: `feat/supabase-backend-migration`  
Supabase project: `ozuvawktzvfhofsmqrkg` (`Gicomm Butterfly`)

## Decision

Supabase Auth is the sole target identity provider for Gicomm. The legacy SQLite `users` and `sessions` model will be retired only after all dependent API routes, authorization checks, profile creation, and frontend flows have been migrated and tested. No dual-auth fallback is permitted in the final state.

## Verified current state

- Supabase project status: `ACTIVE_HEALTHY`, PostgreSQL 17.11.
- Hosted migration history contains 16 migrations, through `016_product_file_document_formats`.
- The hosted public schema has 36 tables; all 36 have RLS enabled.
- `public.profiles.id` references `auth.users.id`.
- Migration 001 already installs a private `handle_new_user()` trigger that creates a profile after an Auth user is inserted. It derives a display name from user metadata/email and uses `ON CONFLICT DO NOTHING`.
- Existing RLS policies already use `auth.uid()` for ownership and `auth.jwt()->'app_metadata'->>'role'` for privileged admin checks in key tables.
- The deployed Edge Function `gicomm-admin` is active, JWT verification enabled, v4; it currently handles admin user listing and role changes, not the whole marketplace API.
- Existing browser adapter `js/adapters/api.js` routes sign-up, sign-in, sign-out, recovery, Google credential exchange, and current-user lookup to the Node API. It also contains Demo Mode fallbacks.
- Existing Node API uses SQLite `users` and `sessions`, custom scrypt password hashes, and custom HttpOnly cookie sessions. These are not interchangeable with Supabase Auth sessions.
- Existing Google login uses Google Identity Services credential verification through the Node API; this must be replaced by Supabase OAuth (Google provider) or an explicitly approved, separately tested flow. The target is Supabase Auth OAuth.
- The SQLite inventory supplied for the old snapshot reports 17 tables, 0 users, 0 products, and 0 sessions. It is not treated as a production data source. It is a 4 KB main DB with a 490,312-byte WAL sidecar; do not delete or checkpoint source sidecars during this work.
- Existing public catalog reads are already routed directly to Supabase for published products through `js/adapters/supabase-public.js`. Other authenticated operations remain on the Node API.

## Identity and authorization rules

1. `auth.users.id` is the canonical Gicomm user ID. Every profile, seller, buyer, order, conversation, message, wishlist, and other user-owned record must reference this UUID consistently.
2. User-editable `user_metadata` is profile/onboarding data only. Never use it for authorization.
3. Roles such as `buyer`, `seller`, and `admin` must be assigned only by trusted server-side logic and stored in `app_metadata` or a protected role table. Client-side role writes and user-editable metadata are forbidden.
4. RLS is the final row-level authorization boundary. API authorization must not rely on a user ID supplied in the request body.
5. Every authenticated request must validate the access token with Supabase Auth (for example, server-side `getUser(token)`) or use an officially supported Supabase client flow that verifies the user. Do not trust decoded JWT claims without signature validation.
6. Never expose Supabase secret/service-role keys in browser code, repository files, logs, or user-visible output. Browser code uses only the publishable key.
7. No default/demo identity is allowed to silently authenticate as a real user. Demo Mode must be explicitly isolated from production and must never grant admin privileges.
8. Legacy scrypt hashes cannot be assumed compatible with Supabase Auth. If actual legacy accounts are later discovered, use a controlled account-recovery/password-reset migration or a separately reviewed supported import path. Never export password hashes to the browser or inventory reports.

## Phased implementation

### Phase 1 — Contract and audit (this branch)
- Record current Auth routes, frontend adapter contract, Supabase tables, RLS assumptions, and data ownership.
- Do not alter hosted schema or production login behavior.
- Establish the test matrix and migration gates.

### Phase 2 — Supabase Auth client and frontend adapter
- Pin a reviewed `@supabase/supabase-js` version and commit the lockfile.
- Create one shared browser client configured with the project URL and publishable key.
- Replace `getUser`, `signUp`, `signInWithPassword`, `signOut`, password recovery/update, and Google OAuth calls with Supabase Auth APIs.
- Subscribe once to `onAuthStateChange`; handle `INITIAL_SESSION`, `SIGNED_IN`, `SIGNED_OUT`, `TOKEN_REFRESHED`, and recovery events without duplicate listeners.
- Preserve the existing signup wizard, terms/privacy acceptance, username uniqueness, onboarding preferences, redirect validation, and UX.
- Ensure email confirmation and redirect allowlist behavior are explicitly configured before enabling public signup.
- Remove production Demo Mode fallback after parity tests pass.

### Phase 3 — Backend token verification and identity mapping
- Replace SQLite session lookup with Supabase JWT validation at the API boundary.
- Derive the current user only from the validated Supabase user; ignore client-provided actor IDs.
- Migrate each API route in bounded groups: profile/onboarding; wishlist/social; seller/product/moderation; chat/attachments; orders/payment events; admin operations.
- Use a request-scoped Supabase client carrying the user's access token for normal operations so RLS applies.
- Keep privileged operations isolated in trusted server code; never send secret keys to clients.
- Preserve audit trails and enforce admin authorization using trusted app metadata or a protected role table.

### Phase 4 — Schema and RLS parity
- Compare all Node SQL operations with existing Supabase table definitions and policies.
- Close schema gaps before changing callers. Do not invent order-item links, conversation creators, policy acceptance text, or attachment-view semantics.
- Add/adjust migrations only after review. Preserve the 16 existing hosted migrations and never edit applied migration files.
- Verify RLS for anon, authenticated owner, authenticated non-owner, seller, and admin contexts.
- Review Storage policies for avatars, campaign banners, chat attachments, product assets/files, and seller branding.

### Phase 5 — Cutover and retirement
- Test signup, email confirmation, password login, Google OAuth, recovery, logout, token refresh, multiple tabs, expired sessions, and revoked/disabled users.
- Test every feature route and RLS boundary with positive and negative cases.
- Remove legacy SQLite auth/session code only after all routes are migrated and tests pass.
- Keep a rollback path that restores the previous deployment without re-enabling a second production identity system.
- Do not declare production ready until health checks, API integration tests, RLS tests, and end-to-end flows pass.

## Required test matrix

| Area | Positive tests | Negative/security tests |
|---|---|---|
| Signup | new account, profile trigger, terms and onboarding | duplicate email/username, invalid consent, registration closed |
| Password | valid sign-in, password update | wrong password, unconfirmed email, disabled user |
| OAuth | Google redirect/callback, existing identity linking behavior | invalid redirect, provider unavailable, mismatched state |
| Session | refresh, reload, multiple tabs, logout | expired/revoked token, stale client state |
| Profile | own profile read/update | update another user's profile |
| Roles | trusted admin/seller access | user_metadata role forgery, client role escalation |
| RLS | owner access and public published catalog | cross-user read/write, anonymous private data |
| Marketplace | products, wishlist, Your Product, seller workflows | IDOR, status escalation, ownership reassignment |
| Chat | conversation membership, attachments, view modes | non-member access, attachment path guessing |
| Commerce | order history, idempotent webhook events | forged payment state, replayed webhook |
| Admin | audited moderation and admin actions | non-admin access, unauthorized role assignment |

## Operational safeguards

- No destructive SQL, table drops, bulk data imports, or changes to production Auth settings in Phase 1.
- No secrets or real user data in GitHub commits or inventory reports.
- No Vercel production deployment until the backend architecture is complete and the commercial hosting plan is appropriate.
- The old SQLite snapshot is not a migration source unless a later forensic review establishes that it is complete and authoritative.
