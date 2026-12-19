# OBocas — Stage 9 Step 4: Next.js Application Implementation Plan

**Project:** OBocas — Digital Gift Store
**Stage:** 9
**Step:** 4 — Application Implementation Plan
**Status:** Planning only — not implemented
**Owner approval required:** Yes (Stage 8 owner approval still pending verification)
**Date:** 2026-12-15

---

## 1. Purpose

This document outlines the revised plan for Stage 9 Step 4 — the Next.js application implementation for OBocas. It is a **planning document only**. Creating this document does **not** authorize any Step 9.1 implementation work. No source code, packages, environment files, or migrations are created or modified by this document.

---

## 2. Scope and Constraints

### 2.1 Approved Scope
- Digital gifts only — no physical products, inventory, warehousing, shipping, courier, or fulfillment features.
- Target markets: Saudi Arabia (SAR) and Bangladesh (BDT).
- Supported languages: Arabic (RTL), Bengali (LTR), English (LTR).
- Language selection is independent of market/currency selection (CLAUDE.md §৩).
- SAR and BDT financial records are never mixed without approved exchange-rate conversion.

### 2.2 Hard Constraints (Planning Only)
- Do not initialize Next.js.
- Do not install packages.
- Do not modify application source code.
- Do not modify or execute Supabase migrations.
- Do not create environment files.
- Do not commit or push to GitHub.
- Do not silently change Stage 0–8 documentation.
- Do not introduce unapproved technologies.
- Do not hardcode tax rates or payment assumptions without verification.

### 2.3 Existing Implementation vs. Proposed Architecture vs. Future Work

| Category | Description |
|---|---|
| **Existing implementation** | Stage 0–8 documentation, 10 Supabase migration files, README.md, CLAUDE.md, `.gitignore`. All already approved and unchanged. |
| **Proposed architecture** | The roadmap in Section 5 below — not yet implemented. |
| **Unresolved decisions** | Tailwind CSS version, i18n library, payment gateway, email provider, WhatsApp provider, recipient identity verification, service-role client use cases — all pending owner approval. |
| **Future work** | Steps 9.1–9.10 below, each requiring separate owner approval before starting. |

---

## 3. Repository State Verification (Pre-Creation)

| Item | Verified Value |
|---|---|
| Current branch | `main` |
| Working tree | Clean (`git status --short` → no output) |
| Last commit | `5d5b9c4 docs: add project instructions CLAUDE.md` |
| Existing migration files | Exactly 10 |
| Migration numbering gaps | `0008`, `0009`, `0011`, `0012`, `0014` (do not exist) |
| Stage 9 documentation folder | Did not exist before this document |
| Node.js version | v26.15.0 |
| npm version | 11.21.3 |

### 3.1 Existing Supabase Migration Files (Unchanged)

1. `0001_extensions.sql`
2. `0002_user_auth_schema.sql`
3. `0003_market_localization.sql`
4. `0004_gift_categories_templates.sql`
5. `0005_gift_creation.sql`
6. `0006_recipient_access_tokens.sql`
7. `0007_orders_payments.sql`
8. `0010_admin_system.sql`
9. `0013_rls_policies.sql`
10. `0015_seed_data.sql`

No migration file is modified, renamed, deleted, or executed by this plan.

---

## 4. Corrections Applied

| # | Correction | Applied |
|---|---|---|
| 1 | Tailwind CSS version selection kept open — selected during implementation after checking official documentation; no premature commitment to v4 | Yes |
| 2 | Stage 8 owner approval clearly stated as pending verification — no implementation may start until confirmed | Yes |
| 3 | Creating this planning document does NOT authorize Step 9.1 implementation — separate approval required | Yes |
| 4 | No hardcoded Next.js version — latest stable compatible version selected at implementation time | Yes |
| 5 | Supabase admin.ts optional — server-only privileged use case; Service Role key bypasses RLS, requires strict authorization | Yes |
| 6 | middleware.ts and messages/en.json deferred until i18n library selection (next-intl vs react-intl unresolved) | Yes |
| 7 | Bearer-token security terminology — bearer links do not verify recipient identity; RLS reviewed table-by-table | Yes |
| 8 | Node.js and npm compatibility verified against selected Next.js version's official requirements | Pending implementation |
| 9 | All 10 migration filenames and numbering gaps preserved unchanged | Yes |
| 10 | All approved project decisions, digital-only scope, Stage 0–8 documents preserved | Yes |

---

## 5. Revised Roadmap (Steps 9.1–9.10)

Each step lists Objective, Scope, Prerequisites, Expected Files, Security Considerations, Verification Criteria, and Explicit Approval Requirements.

### 9.1 Next.js + TypeScript + Tailwind Foundation

**Objective:** Establish a working Next.js App Router foundation with TypeScript and Tailwind CSS.

**Scope:** Minimum project configuration only. No business features (no dashboard, gift creation, checkout, etc.). Foundation files only: `layout.tsx`, `page.tsx`, `globals.css`.

**Prerequisites:**
- Stage 8 owner approval verified.
- Node.js and npm compatibility with selected Next.js version confirmed against official documentation.
- Separate owner approval for Next.js initialization and package installation.

**Expected files (proposed, not created by this document):**
- `package.json`
- `next.config.ts`
- `tsconfig.json`
- `tailwind.config.*` (version-dependent; not assumed)
- `postcss.config.*` (version-dependent)
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/globals.css`

**Security considerations:** No secrets in configuration. `.env.local` covered by `.gitignore`.

**Verification criteria:** `npm run build` succeeds; `tsc --noEmit` is clean.

**Explicit approval:** Owner approval required before Next.js initialization and package installation.

### 9.2 Local Development and Build Verification

**Objective:** Verify dev server, production build, and type checks locally.

**Scope:** Verification only — no new features.

**Prerequisites:** Step 9.1 complete.

**Verification:** `npm run dev` runs; `npm run build` passes; `tsc --noEmit` clean.

### 9.3 Supabase Environment and Migration Preparation

**Objective:** Prepare local Supabase environment and inventory existing migrations.

**Scope:** `.env.example` template (no real keys), migration inventory only.

**Prerequisites:** Step 9.1 complete; Stage 8 owner approval verified.

**Expected files (proposed):** `.env.example` only.

**Security considerations:** `.env.example` contains no real secrets. `.env.local` never committed to git.

**Verification:** All 10 existing migration files confirmed; gaps `0008`, `0009`, `0011`, `0012`, `0014` documented.

**Explicit approval:** Owner approval required before running `supabase db reset` or executing any migration.

### 9.4 Secure Supabase Client Architecture

**Objective:** Define browser, SSR, and optional admin Supabase clients.

**Scope:**
- Browser client: public/publishable Anon Key, client-side components.
- SSR server client: public Anon Key + cookie-based sessions, server components.
- Admin client (`admin.ts`): **optional** — created only if a specific approved server-only use case requires it.

**Expected files (proposed):** `src/lib/supabase/browser.ts`, `src/lib/supabase/server.ts`. `src/lib/supabase/admin.ts` only if a specific server-only use case is approved.

**Security considerations:**
- Service Role key never exposed to browser/frontend code.
- Service Role access can bypass RLS — requires strict server-only authorization.
- No privileged secrets in browser bundles.

**Explicit approval:** Owner approval required before using this architecture.

### 9.5 Arabic/Bengali/English i18n

**Objective:** Locale routing (`/[locale]/`), Arabic (RTL), Bengali (LTR), English (LTR).

**Scope:** Locale configuration, middleware, direction handling.

**Prerequisites:** Steps 9.1–9.4 complete.

**Expected files (proposed):** `middleware.ts` only after i18n library selection. `messages/en.json` as placeholder only — not finalized until i18n library selected.

**Security considerations:** None specific.

**Explicit approval:** Owner approval required for i18n library selection (next-intl vs react-intl — unresolved).

### 9.6 UI Foundation and RTL/LTR Support

**Objective:** Base UI components, Tailwind direction support.

**Scope:** UI shell only — no gift features.

**Prerequisites:** Steps 9.1–9.5 complete.

**Expected files (proposed):** `src/components/ui/*`, `src/app/[locale]/layout.tsx`.

**Security considerations:** None specific.

**Explicit approval:** Owner approval required for any UI component library selection.

### 9.7 Core Digital Gift Features

**Objective:** Gift creation, viewer, checkout pages (digital only).

**Scope:** `/create`, `/g/[slug]`, `/checkout`. No physical product or shipping fields.

**Prerequisites:** Steps 9.1–9.6 complete; database migrations approved.

**Expected files (proposed):** `src/app/[locale]/create/page.tsx`, `src/app/[locale]/g/[slug]/page.tsx`, `src/app/[locale]/checkout/page.tsx`.

**Security considerations:**
- Bearer-token security: bearer links grant possession-based access, not identity verification.
- Slug hash only (SHA-256); no raw tokens stored in database.
- RLS reviewed table-by-table, policy-by-policy — no blanket full RLS claim.

**Explicit approval:** Owner approval required before any customer-facing feature.

### 9.8 Approved External Integrations

**Objective:** Integrate only owner-approved payment/email/WhatsApp providers.

**Scope:** Edge functions, delivery dispatch; all provider selections unresolved.

**Expected files (proposed):** `edge-functions/*` — only after provider approval.

**Security considerations:** HMAC webhook verification, idempotency keys, frontend never marks orders paid; Service Role key server-only.

**Explicit approval:** Separate owner approval for each provider (payment, email, WhatsApp).

### 9.9 Security and Testing

**Objective:** RLS audit, token-hash verification, security testing.

**Scope:** RLS policies, access logs, SHA-256 hashes, test suite.

**Prerequisites:** Steps 9.4, 9.7 complete; database access.

**Expected files (proposed):** `tests/*`, RLS policy review notes.

**Security considerations:**
- RLS reviewed table-by-table — no blanket full RLS claim.
- Secrets protected from leakage — stored only in environment variables.
- No raw tokens in database.

**Explicit approval:** Owner approval required for security methodology before staging.

### 9.10 Staging and Production Deployment

**Objective:** Deploy to staging on Vercel, then production (owner approval).

**Scope:** Vercel project, environment variables, domain.

**Prerequisites:** Steps 9.1–9.9 complete and approved.

**Expected files (proposed):** `vercel.json`; production secrets in Vercel dashboard only — never in git.

**Security considerations:** Production secrets in Vercel dashboard, not in git repository.

**Explicit approval:** Owner approval required for production deployment and domain.

---

## 6. Unresolved Decisions

| Decision | Status |
|---|---|
| Stage 8 owner approval | **Pending verification** — prerequisite for any implementation |
| Next.js version | Selected at implementation time after checking official documentation |
| Tailwind CSS version | Open — selected during implementation after checking official documentation |
| i18n library | next-intl vs react-intl — unresolved |
| Payment gateway | Moyasar / Tap / HyperPay / Razorpay — unverified, separate approval needed |
| Email provider | Supabase Email / SendGrid — unverified |
| WhatsApp provider | UltraMsg / Twilio — unverified |
| Recipient identity verification | Optional 4-digit PIN / email challenge / login required — open decision |
| Supabase admin.ts use case | Optional — only for specific approved server-only use cases |

---

## 7. Prerequisites Before Any Implementation

1. Stage 8 owner approval must be verified.
2. Node.js/npm compatibility with selected Next.js version must be confirmed against official documentation.
3. Separate owner approval for each implementation step (9.1–9.10).
4. Separate owner approval for each external provider (payment, email, WhatsApp).
5. Separate owner approval for i18n library selection.
6. Separate owner approval for any migration execution.

---

## 8. Rules and Commitments

- Follow root CLAUDE.md.
- Preserve all Stage 0–8 documents unchanged.
- Do not modify README.md or CLAUDE.md.
- Do not initialize Next.js.
- Do not install packages.
- Do not modify source code.
- Do not modify or execute Supabase migrations.
- Do not create environment files.
- Do not commit or push.
- Digital gifts only — no physical products or shipping features.
- Language selection independent of market/currency selection.
- SAR and BDT financial records never mixed without approved exchange-rate conversion.
- No raw tokens in database; SHA-256 token-hash method only.
- Service Role key never exposed to frontend/browser code.
- Bearer links = possession-based access, not recipient identity verification.
- RLS reviewed table-by-table, policy-by-policy.

---

## 9. Document Location

**Path:** `docs/09-application-implementation/01-application-implementation-plan.md`

This document follows the existing documentation naming convention (`docs/NN-নাম/NN-ফাইল.md`, e.g., `docs/08-implementation-architecture/01-architecture-overview.md`).

---

**End of plan. No implementation authorized by this document. Stop and wait for separate owner approval before beginning Step 9.1.**
