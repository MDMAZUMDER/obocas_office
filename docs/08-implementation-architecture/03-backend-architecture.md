# OBocas.com – Backend Architecture

## 1. Overview

OBocas.com uses **Supabase as the backend-as-a-service**. There is no self-managed application server. Business logic that cannot be expressed in Row Level Security (RLS) or database triggers runs in **Supabase Edge Functions** (Deno-based, TypeScript).

## 2. Backend Components

| Component | Responsibility | Location |
|-----------|---------------|----------|
| PostgreSQL + RLS | Data storage, row-level security, relationships | Supabase |
| Supabase Auth | Authentication, sessions, JWT | Supabase |
| Supabase Storage | Gift media, template assets (private buckets) | Supabase |
| Edge Functions | Payment webhook verification, QR generation, delivery triggers | Supabase Edge |
| Realtime (optional) | Order status updates (future, unverified) | Supabase Realtime |

## 3. Edge Functions

| Function | Purpose | Trigger | Verified? |
|----------|---------|---------|-----------|
| `payment-webhook` | Verify gateway webhook (HMAC), mark order paid, publish gift | HTTP POST from gateway | Architecture verified; gateway-specific HMAC unverified |
| `generate-qr` | Generate QR code image from gift access slug URL | Internal call | Verified (QR = visual of slug URL, no sensitive data) |
| `send-delivery` | Trigger email + WhatsApp delivery after publish | Internal call | Channel verified; provider unverified |
| `archive-drafts` | Soft-delete drafts inactive 30+ days (pg_cron alternative) | Scheduled (cron) | Verified per data lifecycle |

## 4. Business Logic Rules (verified from Stage 1–7)

- **Frontend never marks orders paid.** Only a verified webhook (HMAC + idempotency key) transitions `orders` to `paid` and `gift_instances` to `published`.
- **Access slug:** high-entropy, generated server-side. Stored as `access_slug_hash` only. Raw slug never in database.
- **QR code:** visual representation of the access slug URL (`obocas.com/g/{slug}`). No separate QR table. No sensitive data encoded in QR.
- **Language independent of market/currency:** frontend selects all three independently.
- **No `SECURITY DEFINER` functions unless absolutely necessary.**
- **No physical gift functionality:** no shipping, inventory, warehouse, courier tables or logic.

## 5. Request Flow (server-side)

```
Gateway Webhook → Edge Function `payment-webhook`
  1. Verify HMAC signature (gateway-specific secret, env var)
  2. Check idempotency key (reject duplicates)
  3. Update orders → paid, payment_transactions → success
  4. Update gift_instances → published
  5. Trigger generate-qr + send-delivery (async)
```

```
Gift View (/g/[slug]) → Database (RLS)
  1. Client hashes slug
  2. SELECT gift_instances WHERE access_slug_hash = hash AND status = 'published'
  3. Return gift content or 404
```

## 6. What Runs Where

| Logic | Where | Reason |
|-------|-------|--------|
| Template browsing (public read) | PostgreSQL + RLS | Simple SELECT, RLS policy |
| Gift creation draft | PostgreSQL + RLS | INSERT with auth.uid() or guest |
| Payment verification | Edge Function | HMAC secret must be server-side |
| QR generation | Edge Function | Image generation, server-side |
| Email/WhatsApp delivery | Edge Function | API keys server-side |
| Order status query | PostgreSQL + RLS | SELECT with auth.uid() |
| Admin audit log | PostgreSQL + RLS | INSERT into admin_activity_logs |

## 7. Verification Status

| Decision | Status |
|----------|--------|
| Supabase Edge Functions for server logic | Verified (Stage 1–7, DEC-001) |
| Webhook HMAC + idempotency | Verified pattern; gateway secret unverified |
| QR as slug URL visual, no QR table | Verified (Stage 4/7) |
| Access slug hash-only storage | Verified (Stage 4/7) |
| No SECURITY DEFINER unless necessary | Verified (security rule) |
| Specific Edge Function names/signatures | **Unverified** — implementation detail |
| pg_cron vs Edge Function for archival | **Unverified** |

---

*Document: 03-backend-architecture.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*