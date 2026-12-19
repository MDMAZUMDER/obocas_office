# OBocas.com – Architecture Overview

## 1. High-Level Architecture

OBocas.com is a premium digital-only gift creation and delivery platform targeting Saudi Arabia (KSA, SAR) and Bangladesh (BD, BDT) with trilingual support (Arabic RTL, English LTR, Bengali LTR).

The architecture follows a **frontend + Backend-as-a-Service (BaaS)** model:

- **Frontend:** Next.js 15+ App Router, TypeScript, Tailwind CSS — deployed on Vercel
- **Backend/Database:** Supabase (PostgreSQL, Auth, Storage, Edge Functions, Row Level Security)
- **External services:** Payment gateways (per market), email (Supabase Email / SendGrid), WhatsApp (delivery)

No application server is self-managed. Business logic runs in Supabase Edge Functions and in the Next.js frontend/Server Components.

## 2. Technology Stack (verified from Stage 1–7)

| Layer | Technology | Status |
|-------|-----------|--------|
| Frontend framework | Next.js 15+ App Router | Verified (Stage 1–7) |
| Frontend language | TypeScript | Verified (Stage 1–7) |
| Styling | Tailwind CSS | Verified (Stage 1–7) |
| Backend / BaaS | Supabase (PostgreSQL, Auth, Storage, Edge Functions, RLS) | Verified (Stage 1–7) |
| Hosting | Vercel | Verified (Stage 1–7) |
| Email | Supabase Email / SendGrid | Verified (Stage 1–7) |
| WhatsApp | For gift delivery (provider TBD) | Verified as channel; provider unverified |
| Payment gateways | Moyasar, Tap Payments, HyperPay, Razorpay | **Unverified** — compatibility per market not confirmed |
| Source control | GitHub | Verified |
| AI strategy | Free/open-source models (client-side or free tier) | Verified (DEC-006) |

**Language/Market/Currency independence (verified):** Language (ar/en/bn), market (KSA/BD), and currency (SAR/BDT) are independently configurable. A user can browse KSA in Bengali or BD in Arabic. Defaults: KSA→Arabic+SAR, BD→Bengali+BDT.

## 3. System Components

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Browser (Next.js)                 │
│  • App Router pages & Server Components                      │
│  • i18n (AR/EN/BN, RTL for Arabic)                           │
│  • Gift creation, checkout, gift viewing                     │
└──────────────┬──────────────────────────────────────────────┘
               │ HTTPS + JWT
               ▼
┌─────────────────────────────────────────────────────────────┐
│              Supabase Edge Functions                          │
│  • Payment webhook verification                              │
│  • QR code generation                                         │
│  • WhatsApp/email delivery triggers                           │
│  • Business logic not suitable for RLS                       │
└──────────────┬──────────────────────────────────────────────┘
               │ Service Role + RLS
               ▼
┌─────────────────────────────────────────────────────────────┐
│              Supabase PostgreSQL (RLS)                        │
│  • profiles, user_preferences, roles                          │
│  • gift_templates, gift_instances                              │
│  • orders, order_items, payment_transactions                 │
│  • countries, languages, market_languages                     │
│  • gift_delivery_schedules, gift_access_logs                  │
└─────────────────────────────────────────────────────────────┘
```

### 3.1 Diagram 1 — Overall System Architecture

```mermaid
flowchart TB
    subgraph Client[Client Browser]
        UI[Next.js App Router\nTypeScript + Tailwind\nAR/EN/BN · RTL for Arabic]
        GS[Guest Checkout\n(no account required)]
        RC[Registered Customer\nSupabase Auth session]
    end

    subgraph Edge[Supabase Edge Functions]
        WH[Payment Webhook Verify\n(HMAC + Idempotency)]
        QR[QR Code Generation]
        DL[Digital Delivery Triggers\nEmail · WhatsApp]
    end

    subgraph Supabase[Supabase BaaS]
        AUTH[Supabase Auth\nJWT · Sessions · MFA]
        DB[(PostgreSQL + RLS\nGifts · Orders · Payments · Users)]
        ST[Supabase Storage\nGift media · Template assets]
    end

    subgraph External[External Services]
        PG[Payment Gateway\n(Moyasar / Razorpay / others)\n**Unverified** per market]
        EM[Email Service\n(Supabase Email / SendGrid)]
        WA[WhatsApp Platform\n(Gift delivery)]
    end

    Client -->|HTTPS + JWT| Edge
    Client -->|HTTPS| Supabase
    GS -->|Guest checkout| Edge
    RC -->|Authenticated| Edge

    Edge -->|Service Role + RLS| DB
    Edge -->|Storage Client| ST
    Edge -->|Verify JWT| AUTH

    Edge -.->|Webhook (HMAC)| WH
    PG -.->|Webhook| WH
    Edge -->|API| EM
    Edge -->|Deep link| WA

    classDef client fill:#ffe,stroke:#990,stroke-width:2px;
    classDef edge fill:#eef,stroke:#36f,stroke-width:2px;
    classDef supabase fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef ext fill:#efe,stroke:#393,stroke-width:2px;
    class UI,GS,RC client;
    class WH,QR,DL edge;
    class AUTH,DB,ST supabase;
    class PG,EM,WA ext;
```

## 4. Security Model (verified from Stage 1–7)

- **Row Level Security (RLS)** on all user-owned tables using `auth.uid()`.
- **Supabase Auth** manages `auth.users`; `profiles` links via `auth.users(id)`.
- **Access tokens:** high-entropy `access_slug` used as the unified token for the private gift link and QR code. Raw tokens are **never stored** — only token hashes are stored (`access_slug_hash`).
- **Frontend never marks orders as paid.** Payment confirmed only via verified webhook (HMAC + idempotency).
- **No `SECURITY DEFINER` unless absolutely necessary.**
- **No secrets or credentials in seed data.**

## 5. Bearer-Link Security Limitation (required by Stage 8)

The private gift link (`obocas.com/g/{slug}`) is a **bearer link**: anyone who possesses the URL can access the gift without authentication. This is by design — recipients do not need to register or log in to view a gift.

**Limitation:** Link possession equals access. If the link is intercepted, forwarded, or guessed (high-entropy slugs make guessing impractical but not impossible), an unintended party can view the gift.

**Recipient identity verification:** Stage 8 does **not** silently assume OTP or login verification. Whether to add recipient identity verification (e.g., optional 4-digit PIN, email challenge, or login) is an **open decision requiring owner approval** (see 14-open-decisions.md). The bearer-link limitation must be acknowledged and the additional-verification decision documented before implementation.

## 6. Digital-Only Scope (enforced)

OBocas.com is strictly a digital gift store. The following are **out of scope** and must not appear in this architecture:

- Physical products, physical inventory, warehouse management
- Shipping, courier management, physical delivery, physical fulfillment
- `user_addresses`, `gift_responses`, `gift_interactions` tables (removed, must not be created)

## 7. Verification Status

| Decision | Source | Status |
|----------|--------|--------|
| Supabase BaaS + Next.js frontend | Stage 1–7, DEC-001 | Verified |
| RLS with `auth.uid()` | Stage 4/7, 14-rls-security-planning | Verified |
| Unified access token (link + QR), hash-only storage | Stage 4/7 | Verified |
| Frontend never marks orders paid | Stage 4/7, DFD purchase | Verified |
| Language independent of market/currency | Stage 4/7, market-localization | Verified |
| Payment gateway compatibility per market | Stage 8 requirement | **Unverified** |
| WhatsApp delivery provider | DEC-007 lists UltraMsg/Twilio; not confirmed | **Unverified** |
| Email provider (SendGrid vs Supabase Email) | DFD overview lists both; not confirmed | **Unverified** |

---

*Document: 01-architecture-overview.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*