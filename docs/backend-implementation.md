# Historical backend implementation notes

This document records the previous Supabase-oriented design and implementation decisions. It is retained as migration context only; it does **not** describe the active runtime on the P0 provider-neutral branch.

For the current active architecture, local-demo limitations, P0 acceptance checklist, and future Supabase adapter mapping, see p0-architecture.md.

Important preservation rules:

- Historical migrations 001–008 (including 004.1) remain immutable.
- Do not edit, rename, replay, or blindly apply historical migrations.
- The active P0 branch selects the browser-only local demo adapter from js/core/platform.js.
- Page modules must not load js/lib/supabase.js, initialize the Supabase SDK, or make Supabase network requests.
- Existing Supabase project configuration and SQL files are retained as preparation material; they are not activated by the P0 frontend.
- Local demo authentication, role checks, and session data are not production security boundaries.

Any future production integration must first inspect the live project schema, migration ledger, grants, RLS and Storage policies, and deployed functions. The production adapter must enforce authorization in trusted server/database code, not only in browser code.
