<div align="center">
  <img src="assets/readme/gicomm-hero.svg" alt="Gicomm — Discover digital work" width="100%" />

  <p>
    <strong>A digital marketplace for discovering useful, thoughtful and creative digital work.</strong>
  </p>

  <p>
    <a href="https://github.com/Zarr-Dev/gicomm/actions/workflows/p0-ci.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/Zarr-Dev/gicomm/p0-ci.yml?branch=work%2Fp0-provider-neutral&label=CI&logo=github" alt="GitHub Actions CI" />
    </a>
    <img src="https://img.shields.io/badge/version-0.2.0-7564C8?logo=semver&logoColor=white" alt="Version 0.2.0" />
    <img src="https://img.shields.io/badge/runtime-Node.js%2022%2B-43853D?logo=node.js&logoColor=white" alt="Node.js 22 or newer" />
    <img src="https://img.shields.io/badge/database-SQLite-1475C5?logo=sqlite&logoColor=white" alt="SQLite" />
    <img src="https://img.shields.io/badge/stage-active%20development-9B8AE8" alt="Active development" />
  </p>

  <p>
    <a href="#about-gicomm">About</a> ·
    <a href="#marketplace-experience">Marketplace</a> ·
    <a href="#how-the-marketplace-works">How it works</a> ·
    <a href="#technology--architecture">Architecture</a> ·
    <a href="#getting-started">Get started</a>
  </p>
</div>

---

## About Gicomm

**Gicomm** is an early-stage digital marketplace ecosystem designed to make digital creations easier to discover and understand. It brings applications, e-books, games, films and other digital media into one catalog, with product information, creator identity and declared license terms presented in a consistent experience.

The idea is simple: people should be able to explore digital work without jumping between scattered sources, while creators should eventually have a more structured way to introduce and manage their work.

Gicomm is being developed around three principles:

- **Discoverability** — make digital work easier to find through categories, search and a clear catalog.
- **Clarity** — help visitors understand what a product is, who created it and which license terms are declared.
- **Trust** — keep account permissions, creator access and listing review behind deliberate platform rules.

> **Discover. Understand. Save.**
>
> A home for digital discovery — built one reliable marketplace feature at a time.

## Marketplace experience

Gicomm focuses on four digital categories:

<p align="center">
  <img src="assets/readme/gicomm-categories.svg" alt="Gicomm's four categories: Applications, E-books, Games, and Films and Media" width="100%" />
</p>

| Category | What belongs here |
|---|---|
| **Applications** | Software, utilities and productivity tools |
| **E-books** | Digital books, guides and learning resources |
| **Games** | Games and interactive gaming content |
| **Films & Media** | Films, video, audio and other audiovisual media |

The catalog is designed to surface published products only. Visitors can search, browse categories, sort results and open a dedicated product page. Product cards and detail pages can show the product type, category, creator display name, price information and declared license metadata.

### A Buyer-first marketplace

Every account created through public registration starts as a **Buyer**. This is intentional: Gicomm is designed as a real marketplace with a defined creator-access process, not a free-switching role playground.

A Buyer can:

- Explore the public catalog and product categories.
- Search and sort published digital works.
- Read product descriptions and declared license terms.
- Save interesting products to a personal wishlist after signing in.
- Manage profile details and personal marketplace preferences.

**Seller access is a separate journey.** Public registration does not grant Seller permissions. Creator onboarding is reserved for a future verification, assessment and approval process. The Seller listing and moderation workflow exists in the backend for accounts that already have Seller access, but open Seller registration is not currently available.

## How the marketplace works

<p align="center">
  <img src="assets/readme/gicomm-journey.svg" alt="Buyer discovery journey and the approved Seller listing review process" width="100%" />
</p>

### 1. Buyer discovery

1. A visitor opens the marketplace and explores the catalog.
2. Search, category filters and sorting help narrow the results.
3. The visitor opens a product page to understand its description, creator and declared license.
4. A signed-in Buyer can save or remove the product from a private wishlist.

### 2. Creator listing and review

Seller access is not self-assigned during sign-up. Once a creator has been accepted through the future onboarding process, the intended listing workflow is:

1. **Prepare a draft** — the Seller creates or edits a draft listing with its title, description, category, price metadata and license declaration.
2. **Submit for review** — the Seller submits the draft to the moderation queue.
3. **Admin review** — an Administrator reviews the proposed listing metadata and can approve or reject it with a review note.
4. **Publish** — approved product metadata becomes visible in the public catalog; rejected submissions remain unavailable until corrected.

This is a metadata moderation flow. It does **not** mean the product file is hosted, delivered or purchasable yet.

### 3. Administrator responsibilities

The Admin role is provisioned by the trusted server environment, not through public registration. Admin capabilities in the P0 foundation include:

- Reviewing product submissions and moderation decisions.
- Managing product categories and product types.
- Managing campaign banner records.
- Inspecting a limited user directory and enforcing role-safety rules.
- Recording administrative audit events for important actions.

## Product information and licensing

Product pages can display a declared license type and creator-provided terms. Supported labels in the current data model include:

- Personal Use and Commercial Use
- MIT and Apache License 2.0
- GNU GPL v3.0
- Creative Commons Attribution 4.0
- Creative Commons Attribution-NonCommercial 4.0
- Custom terms supplied by the creator

**Important:** these fields are license disclosures, not a legal verification service or an automated rights-enforcement system. A displayed license does not grant a purchase entitlement, provide a download or guarantee that a creator owns the submitted work.

## Current feature scope

Gicomm is in active development. The table below separates the capabilities represented in the current P0 codebase from marketplace services that have not been activated.

| Area | P0 foundation | Current state |
|---|---|---|
| Identity | Email/password sign-up, sign-in, sign-out and session lookup | Implemented in the Node.js API |
| Account roles | Buyer-first public registration; protected Seller and Admin permissions | Implemented; Seller onboarding remains closed |
| Demo access | Rate-limited demo sign-in with an isolated Buyer session and sample wishlist | Implemented for a connected backend |
| Catalog | Published product reads, categories, search, filters and sorting | Implemented |
| Product details | Product metadata, creator display name and license disclosure | Implemented |
| Wishlist | Account-scoped saved products | Implemented |
| Profiles | Profile updates and account preferences | Implemented |
| Marketplace settings | Theme, typography, catalog display, privacy, navigation and accessibility preferences | Implemented in the account preference API |
| Listing moderation | Draft, submission, review and publication metadata flow | Backend foundation implemented; Seller access is gated |
| Admin tools | Catalog taxonomy, moderation, campaign banners and audit foundation | Implemented in the P0 backend |
| Checkout and payments | Orders, payment processing and purchase entitlements | **Not active** |
| Digital delivery | Private product files, protected downloads and post-purchase library access | **Not active** |
| Email services | Email verification and password-recovery delivery | **Not active** |
| Public Seller onboarding | Verification and approval workflow for new creators | **Planned** |

Prices and sample product records in the seeded catalog are demonstration metadata. They must not be interpreted as a live offer: checkout, payment and file delivery are not enabled.

## Technology & architecture

Gicomm keeps the storefront separate from the trusted backend boundary.

### Core stack

| Layer | Technology |
|---|---|
| Storefront | HTML, CSS and native JavaScript ES modules |
| Backend runtime | Node.js 22+ |
| HTTP server | Node.js built-in HTTP server |
| Database | SQLite with `better-sqlite3` |
| Authentication | Server-side password hashing and session cookies |
| CI | GitHub Actions, Node.js checks and automated tests |
| Frontend hosting path | Vercel static storefront with a same-origin API gateway |
| Backend hosting path | A separate persistent Node.js service |

The active P0 runtime uses **Node.js + SQLite**. Supabase configuration and historical migrations in the repository are retained as reference material; they are not the active authentication or database provider in this runtime.

### Local development topology

```mermaid
flowchart TD
    Visitor["Browser / Visitor"]
    Storefront["Gicomm storefront<br/>HTML · CSS · JavaScript"]
    API["Node.js application server<br/>server/index.js"]
    DB[("SQLite database<br/>gicomm.sqlite")]
    Visitor --> Storefront
    Storefront <-->|Same-origin /api requests| API
    API <--> DB
```

### Hosted deployment topology

The intended hosted topology separates the static storefront from the persistent API service:

```mermaid
flowchart TD
    Browser["Buyer / Visitor"]
    Vercel["Vercel<br/>Static storefront + /api gateway"]
    Backend["Persistent Node.js backend<br/>Trusted API + authorization"]
    Disk[("Persistent SQLite disk")]
    Browser --> Vercel
    Vercel -->|Forward /api/* with gateway secret| Backend
    Backend <--> Disk
```

A persistent disk is required for this SQLite deployment model. The backend must run as a single instance and keep the database outside the public static directory. The hosted Preview and Production environments must use separate backend credentials and databases.

**Deployment status:** the repository contains the Vercel gateway configuration and backend runbook, but the public Vercel project is not yet connected to a persistent backend. The current storefront preview must therefore not be treated as a fully operational online marketplace. See [the backend runbook](docs/vercel-production-runbook.md) before configuring a hosted environment.

### Security foundations

The P0 backend is designed with server-side enforcement:

- Passwords are hashed with Node.js `scrypt` using per-password random salts.
- Session tokens are random; only their SHA-256 digests are stored in SQLite.
- Session cookies are HttpOnly and SameSite=Lax, with Secure enabled in production.
- Public registration always creates Buyer accounts; Admin access is provisioned by the operator.
- Seller-owned listing operations and Buyer wishlist access are scoped to the authenticated user.
- Query identifiers are allowlisted and SQL values are parameterized.
- Authentication and demo entry points use rate limits.
- Privileged Admin actions are recorded in an audit log.

These are P0 foundations, not a claim that the platform has completed an independent production security audit.

## Getting started

### Requirements

- Node.js **22 or newer**
- npm
- Git

### Run locally

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/Zarr-Dev/gicomm.git
   cd gicomm
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a local environment file:

   **macOS / Linux / Git Bash**
   ```bash
   cp .env.example .env
   ```

   **Windows PowerShell**
   ```powershell
   Copy-Item .env.example .env
   ```

4. Open `.env` and set a private Admin email and a unique password of at least 12 characters:

   ```dotenv
   GICOMM_ADMIN_EMAIL=you@example.com
   GICOMM_ADMIN_PASSWORD=replace-with-a-unique-password
   ```

   Keep the real `.env` file out of Git. Do not reuse a personal account password.

5. Start the application:

   ```bash
   npm run dev
   ```

6. Open the local storefront:

   - Storefront: [http://localhost:3000](http://localhost:3000)
   - Backend health: [http://localhost:3000/healthz](http://localhost:3000/healthz)
   - API health: [http://localhost:3000/api/health](http://localhost:3000/api/health)

The server uses port `3000` by default and respects the `PORT` environment variable when supplied.

### Run checks and tests

```bash
npm run check
npm test
```

The automated suite covers authentication, role restrictions, catalog access, wishlist ownership, moderation, account preferences and storefront contracts.

For deployment requirements and environment variables, read:

- [P0 backend guide](docs/p0-backend.md)
- [Vercel production runbook](docs/vercel-production-runbook.md)

## Repository layout

```text
gicomm/
├── assets/
│   └── readme/             # README illustrations
├── css/                    # Storefront, account and admin styles
├── js/
│   ├── adapters/           # API adapter
│   ├── components/         # Shared UI interactions
│   ├── core/               # Platform boundary
│   └── pages/              # Marketplace, auth, product, dashboard and admin
├── server/
│   ├── db.js               # SQLite schema, migrations and seed data
│   ├── index.js            # Node.js API and static server
│   └── *.test.js           # Automated tests
├── docs/                   # Backend and deployment documentation
├── index.html              # Marketplace storefront
├── login.html              # Login and Buyer registration
├── product.html            # Product detail page
├── dashboard.html          # Buyer account and preferences
├── admin.html              # Admin workspace
└── package.json
```

## Development direction

The marketplace is being built in deliberate stages:

1. **Marketplace foundation** — discovery, product metadata, Buyer accounts, wishlist and account preferences.
2. **Creator trust and onboarding** — a defined Seller application, verification and approval process.
3. **Product operations** — private asset storage, file validation, versioning and secure digital delivery.
4. **Commerce** — checkout, payment integration, order records, entitlements and Buyer library.
5. **Production readiness** — email services, operational monitoring, backups, shared rate limiting and a scalable datastore strategy.

A stage is not considered active merely because it appears in this roadmap. Features are marked active only when their implementation and service dependencies are available.

## Project status & contribution

Gicomm is an active, early-stage project. The P0 codebase is intended for development, architecture review and controlled demonstrations—not for real-money transactions or production digital delivery.

Issues and focused technical feedback are welcome through the [GitHub issue tracker](https://github.com/Zarr-Dev/gicomm/issues). Before proposing a change, please check the current implementation and the documentation under `docs/`.

---

<div align="center">
  <strong>Gicomm</strong><br/>
  <sub>Discover digital work. Understand the details. Save what matters.</sub><br/><br/>
  <a href="https://github.com/Zarr-Dev/gicomm">GitHub Repository</a>
</div>
