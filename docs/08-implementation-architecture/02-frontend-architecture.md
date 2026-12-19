# OBocas.com – Frontend Architecture

## 1. Overview

The frontend is a **Next.js 15+ App Router** application with **TypeScript** and **Tailwind CSS**, deployed on **Vercel**. It is the single client for OBocas.com — desktop, tablet, and mobile share the same codebase with responsive layouts.

## 2. Technology Stack (verified)

| Layer | Technology | Status |
|-------|-----------|--------|
| Framework | Next.js 15+ App Router | Verified (Stage 1–7) |
| Language | TypeScript (strict) | Verified (Stage 1–7) |
| Styling | Tailwind CSS | Verified (Stage 1–7) |
| i18n | react-intl / next-intl (to be confirmed) | **Unverified** — library choice not yet approved |
| State | React Context / Zustand / Server State (to be confirmed) | **Unverified** |
| Forms | React Hook Form + Zod (to be confirmed) | **Unverified** |
| HTTP client | fetch / Next.js Server Actions (to be confirmed) | **Unverified** |

## 3. Page Structure

| Route | Purpose | Auth |
|-------|---------|------|
| `/` | Landing page — browse gift templates by market/language | Public |
| `/g/[slug]` | Gift viewer — recipient opens private gift via bearer link | Public |
| `/create` | Gift creation flow — select template, customize, preview | Auth or guest |
| `/checkout` | Order checkout — buyer details, payment initiation | Auth or guest |
| `/order/[id]` | Order status and history | Owner only |
| `/dashboard` | Seller/admin dashboard — template management, gift instances | Role-based |
| `/admin` | Super admin / market admin — user management, RLS audit | Role-based |

## 4. Localization (verified behavior)

- **Languages:** Arabic (ar, RTL), English (en, LTR), Bengali (bn, LTR)
- **Markets:** KSA (SAR), BD (BDT)
- **Independence:** Language selection is independent of market and currency selection. A user can browse KSA in Bengali, or BD in Arabic.
- **Defaults:** KSA → Arabic + SAR; BD → Bengali + BDT; fallback → English
- **Translations:** Stored as `jsonb` in the database (per Stage 4 schema), not separate translation tables. Frontend loads translations per market/language combo.
- **RTL:** Arabic layout mirrors (right-aligned text, reversed flex direction, mirrored icons). Tailwind `rtl` plugin or `direction: rtl` on `<html dir="rtl">`.

## 5. State Management

- **Server state:** Next.js Server Components fetch directly from Supabase via the Supabase client (server-side) or Server Actions.
- **Client state:** Gift customization draft (custom_data JSONB) held in local client state until saved/published.
- **Auth state:** Supabase Auth session (JWT) managed client-side; `auth.uid()` used in RLS.
- **Cart state:** Session-based cart for guest checkout; persisted to `orders` (status `pending`) for registered users.

## 6. Authentication UX

- **Guest checkout:** Supported. No account required to purchase or send a gift. Order created with `buyer_id = NULL`.
- **Registered users:** Email/password via Supabase Auth. `profiles` row links to `auth.users(id)`.
- **Magic link / OTP:** Not assumed. Whether to enable passwordless auth is an open decision (see 14-open-decisions.md).

## 7. Gift Creation Flow (frontend responsibilities)

1. User selects market → currency auto-sets (SAR/BDT); language independent.
2. User browses gift templates (filtered by market availability).
3. User customizes: recipient name, message, media upload (to Supabase Storage), scheduled delivery.
4. Frontend saves `gift_instance` as `draft` status with `access_slug_hash` (hash only — raw slug never stored client-side in a way that exposes it; slug generated server-side).
5. User proceeds to checkout → order created (`pending`) → payment initiated.
6. On verified webhook (payment success), order → `paid`, gift → `published`, access link + QR generated server-side.

## 8. Diagram 2 — Frontend ↔ Backend Communication

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant F as Frontend (Next.js)
    participant S as Supabase Client
    participant EF as Edge Functions
    participant DB as PostgreSQL + RLS
    participant ST as Supabase Storage

    autonumber

    U->>F: Load page (market + language selected)
    F->>S: Fetch templates (public, RLS: read)
    S->>DB: SELECT gift_templates (RLS policy: public read)
    DB-->>S: Templates + translations (jsonb)
    S-->>F: Render template gallery

    U->>F: Customize gift + upload media
    F->>ST: Upload media asset (signed URL)
    ST-->>F: Media URL

    F->>S: Save gift_instance as DRAFT (custom_data jsonb)
    S->>DB: INSERT gift_instances (access_slug_hash, status='draft')
    DB-->>S: gift_instance_id

    U->>F: Checkout (guest or authenticated)
    F->>S: CREATE order (pending, buyer_id NULL if guest)
    S->>DB: INSERT orders + order_items
    DB-->>S: order_id

    F->>F: Redirect to payment gateway (iframe/redirect)
    F->>PG: Payment (external, not in this architecture)

    PG-->>F: Return to /order/[id] (client never marks paid)

    note over F, DB: Webhook (server-side only) confirms payment
    EF->>DB: Webhook verify (HMAC + idempotency)
    DB->>DB: order → paid, gift → published
    EF->>EF: Generate QR (slug → URL image)
    EF->>EF: Trigger email/WhatsApp delivery

    U->>F: Open /g/[slug] (bearer link, public)
    F->>DB: SELECT gift_instance WHERE access_slug_hash = hash(slug)
    DB-->>F: Gift content (if published)
    F-->>U: Render gift viewer
```

## 9. Diagram 4 — Digital Gift Creation & Publishing

```mermaid
flowchart TD
    Start([User starts gift creation])
    SelMarket[Select market KSA/BD\ncurrency: SAR/BDT]
    SelLang[Select language ar/en/bn\n(independent of market)]
    Browse[Browse gift templates]
    Custom[Customize gift\nrecipient, message, media]
    Upload[Upload media to Supabase Storage]
    Draft[Save gift_instance as DRAFT\naccess_slug_hash stored\n(raw slug never stored)]
    Checkout[Proceed to checkout\norder = pending]
    Pay[Payment initiated via gateway]
    Webhook[Webhook received server-side\nHMAC verified + idempotency key]
    Paid{Payment verified?}
    Publish[gift → PUBLISHED\norder → paid]
    QR[QR code generated server-side\n(slug → URL image)]
    Deliver[Email + WhatsApp delivery triggers]
    End([Recipient opens /g/[slug]\nbearer link, public])

    Start --> SelMarket --> SelLang --> Browse --> Custom --> Upload --> Draft --> Checkout --> Pay --> Webhook --> Paid
    Paid -- No --> Pay
    Paid -- Yes --> Publish --> QR --> Deliver --> End

    classDef verified fill:#efe,stroke:#393;
    classDef unverified fill:#ffe,stroke:#f90;
    class Webhook,Publish,QR verified;
    class SelMarket,SelLang,Browse,Custom,Upload,Draft,Checkout,Pay,Deliver unverified;
```

## 10. Frontend Security Notes

- Raw access slugs never exposed in frontend source code or localStorage.
- Slugs are generated server-side (Edge Function) and only the hash is stored.
- JWT tokens stored in httpOnly-cookie-compatible Supabase client; never in localStorage.
- All API calls go through Supabase client with RLS enforced at the database layer.

---

*Document: 02-frontend-architecture.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*