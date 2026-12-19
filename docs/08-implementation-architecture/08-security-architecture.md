# OBocas.com – Security Architecture

## 1. Overview

Security is enforced at the database layer via **Row Level Security (RLS)** using `auth.uid()`, with **Supabase Auth** managing authentication. Edge Functions handle sensitive operations (webhook verification, QR generation, delivery) with the service role key.

## 2. Authentication (verified)

| Component | Detail |
|-----------|--------|
| Auth provider | Supabase Auth |
| User table | `auth.users` (managed by Supabase) |
| Profile link | `profiles.id` FK → `auth.users(id)` |
| Guest checkout | Supported; `orders.buyer_id = NULL` |
| Session | JWT via Supabase client |
| MFA | Not assumed (open decision) |
| Magic link / passwordless | Not assumed (open decision) |

## 3. Authorization / RLS (verified)

- RLS enabled on **all user-owned tables**.
- Policies use `auth.uid()`.
- Users own their own `profiles`, `gift_instances`, `orders`.
- Recipients view published gifts via `access_slug_hash` match (no auth required — bearer link).
- Service role (Edge Functions) bypasses RLS for webhook processing.
- Admin roles (`super_admin`, `market_admin`, `support`) access admin tables.

## 4. Access Token Security (verified)

| Rule | Detail |
|------|--------|
| Unified token | One `access_slug` for private gift link + QR code |
| Raw token storage | **Never** stored in database |
| Stored value | `access_slug_hash` (hash only) |
| Slug generation | Server-side (Edge Function), high entropy |
| QR code | Visual of slug URL; no sensitive data encoded |
| No separate QR table | Confirmed |

## 5. Bearer-Link Security Limitation (required by Stage 8)

The private gift link `obocas.com/g/{slug}` is a **bearer link**: anyone who possesses the URL can view the gift without authentication. This is intentional — recipients do not need to register or log in.

**Limitation:** Possession of the link = access. If the link is intercepted, forwarded, leaked, or guessed, an unintended party can view the gift. High-entropy slugs make guessing impractical but do not eliminate the risk.

**Recipient identity verification:** Stage 8 does **not** silently assume OTP, login, or PIN verification. Whether to add an additional verification step (optional 4-digit PIN, email challenge, or login requirement) is an **open decision requiring owner approval** (see 14-open-decisions.md). This must be explicitly decided before implementation.

## 6. Payment Security (verified pattern)

| Rule | Detail |
|------|--------|
| Frontend never marks paid | Only verified webhook transitions order to `paid` |
| Webhook verification | HMAC signature + idempotency key |
| `verified_via_hmac` | Boolean on `payment_transactions` |
| `raw_response jsonb` | Full gateway response stored for audit |
| Gateway secrets | Server-side environment variables only |

## 7. Data Protection

| Area | Rule |
|------|------|
| PII | Encrypted at rest (Supabase default); no PII in seed data |
| Secrets | Never in seed data; never in git; Vercel Env Vars |
| Access logs | `gift_access_logs` records `access_method`, `ip_address`, `user_agent` |
| Soft deletes | `deleted_at` column; drafts deleted after 30 days inactivity |
| Retention | Payment transactions retained 7 years (per data lifecycle) |
| `SECURITY DEFINER` | Not used unless absolutely necessary |

## 8. Diagram 6 — Private Gift Link / QR Access

```mermaid
sequenceDiagram
    participant S as Sender
    participant EF as Edge Function (server)
    participant DB as PostgreSQL + RLS
    participant R as Recipient (browser)
    participant EM as Email / WhatsApp

    autonumber

    S->>EF: Create gift (draft) → publish after payment
    EF->>DB: INSERT gift_instances (access_slug_hash, status='published')
    DB-->>EF: gift_instance_id

    EF->>EF: Generate access link: obocas.com/g/{slug}
    EF->>EF: Generate QR code (slug URL image, server-side)
    EF->>EM: Send link + QR to recipient
    EM-->>R: Receive gift link / QR

    R->>R: Scan QR or click link → browser opens obocas.com/g/{slug}
    R->>DB: GET /g/{slug} (public, bearer link)
    DB->>DB: Lookup access_slug_hash = hash(slug), status='published'

    alt Gift found & published
        DB-->>R: Gift content rendered
        DB->>DB: INSERT gift_access_logs (view)
    else Not found / draft / expired
        DB-->>R: 404
    end

    note over R, DB: Bearer link — no login required.\nRecipient identity verification is an open decision.\nLink possession = access.
```

## 9. Security Boundaries (from SECURITY-BOUNDARIES.md, referenced)

Trust boundaries TB-01 to TB-10 cover: client-to-frontend, frontend-to-Supabase, Supabase-to-gateway, gateway-to-webhook, email/WhatsApp delivery, admin access, and storage access. RLS policy matrix applied across data stores DS1-DS8.

## 10. Compliance Mapping (reference)

- GDPR: Right to erasure (soft delete + `deleted_at`), data minimization
- SAMA: Saudi cybersecurity framework (KSA operations)
- PCI DSS SAQ-A: Outsourced payment processing (OBocas does not handle card data directly)
- PDPA: Bangladesh data protection (BD operations)

**Compliance implementation status: unverified** (requires legal review).

## 11. Verification Status

| Decision | Status |
|----------|--------|
| Supabase Auth + `auth.uid()` RLS | Verified (Stage 4/7) |
| profiles linked to auth.users(id) | Verified (Stage 4) |
| Access slug hash-only storage | Verified (Stage 4/7) |
| Unified token for link + QR | Verified (Stage 4/7) |
| Frontend never marks orders paid | Verified (Stage 4/7) |
| Bearer-link limitation acknowledged | Verified (Stage 8 requirement) |
| Recipient identity verification method | **Unverified** (open decision) |
| MFA / magic link / passwordless | **Unverified** |
| Compliance implementation (GDPR/SAMA/PCI/PDPA) | **Unverified** |

---

*Document: 08-security-architecture.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*