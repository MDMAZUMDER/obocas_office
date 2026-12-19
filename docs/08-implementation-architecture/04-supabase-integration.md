# OBocas.com – Supabase Integration

## 1. Overview

Supabase is the backend-as-a-service for OBocas.com. It provides PostgreSQL (with Row Level Security), Auth, Storage, and Edge Functions. The Next.js frontend and Edge Functions connect via the Supabase client libraries.

## 2. Supabase Services Used

| Service | Use in OBocas.com | Verified? |
|---------|------------------|-----------|
| PostgreSQL | All tables: profiles, gift_templates, gift_instances, orders, payments, countries, languages, delivery schedules, access logs | Verified (Stage 4/7) |
| Row Level Security | All user-owned tables; policies use `auth.uid()` | Verified (Stage 4/7, 14-rls-security-planning) |
| Supabase Auth | `auth.users`; profiles link via `auth.users(id)`; guest checkout supported (buyer_id NULL) | Verified (Stage 4/7) |
| Supabase Storage | Gift media assets, template assets (private buckets, signed URLs) | Verified (Stage 4) |
| Edge Functions | Payment webhook, QR generation, delivery triggers, archival | Verified (architecture) |
| Realtime | Not used in Stage 8 (future, unverified) | **Unverified** |

## 3. Database Tables (from Stage 4 schema, no SQL generated here)

| Table | Purpose | RLS |
|-------|---------|-----|
| `profiles` | User profile linked to `auth.users(id)` | Owner only |
| `user_preferences` | Language/market preference per user | Owner only |
| `roles` / `permissions` | RBAC: super_admin, market_admin, support | Admin only |
| `user_roles` / `role_permissions` | Role assignment mapping | Admin only |
| `countries` | KSA (SAR), BD (BDT) | Public read |
| `languages` | ar, en, bn with text_direction | Public read |
| `market_languages` | Market-language availability + default | Public read |
| `gift_categories` | Gift categories | Public read |
| `digital_gift_templates` | Template definitions, base_price_sar/bdt, layout_config jsonb | Public read |
| `template_assets` | Template media | Public read |
| `gift_instances` | Personalized gifts; access_slug_hash, custom_data jsonb, status | Owner + recipient (via hash) |
| `gift_media_assets` | Uploaded media per gift instance | Owner only |
| `gift_delivery_schedules` | Recipient email/phone, channel, scheduled_at, status | Owner + recipient |
| `orders` | buyer_id NULL for guest; market_id; currency_code; total_amount; status | Owner only |
| `order_items` | gift_instance_id UNIQUE; unit_price | Owner only |
| `payment_transactions` | gateway_name, transaction_id UNIQUE, status, raw_response jsonb, verified_via_hmac | Service role only |
| `payment_events` | Webhook event log | Service role only |
| `gift_access_logs` | access_method, ip_address, user_agent | Service role + owner |
| `admin_activity_logs` | actor_id, action_type, details jsonb | Admin only |

## 4. Client Setup (architecture, not code)

- **Browser client:** `createClient` with `supabaseUrl` and `supabaseAnonKey` (public, safe in browser). JWT from Supabase Auth session.
- **Server client (Edge Functions):** `createClient` with `supabaseUrl` and `supabaseServiceRoleKey` (server-only, never in browser). Bypasses RLS — used only by trusted Edge Functions for webhook processing.
- **Server Components (Next.js):** Server-side Supabase client with service role or user JWT depending on operation.

## 5. RLS Policy Matrix (verified from 14-rls-security-planning.md)

| Table | Policy | Who |
|-------|--------|-----|
| `profiles` | Users own their row | `auth.uid() = id` |
| `gift_instances` | Owner reads/writes own; recipients read published via hash | `auth.uid() = buyer_id` OR hash match + published |
| `orders` | Owner reads own orders | `auth.uid() = buyer_id` |
| `payment_transactions` | Service role only (webhook writes) | No public policy |
| `gift_access_logs` | Service role inserts; owner reads own | Service role / owner |
| `countries`, `languages`, `gift_categories`, `digital_gift_templates` | Public read | No auth required |
| `admin_activity_logs` | Admin roles insert/read | role check |

## 6. Diagram 3 — Supabase Integration

```mermaid
flowchart LR
    subgraph Client[Client / Next.js]
        SC[Supabase Client\n(anon key, browser)]
    end

    subgraph Edge[Edge Functions]
        EF[Service Role Client\n(server-only key)]
    end

    subgraph Supabase[Supabase Platform]
        AUTH[Supabase Auth\nJWT · Sessions]
        DB[(PostgreSQL\n+ RLS)]
        ST[Storage\n(signed URLs)]
        FN[Edge Functions runtime]
    end

    SC -->|auth.uid() + JWT| DB
    SC -->|public read| DB
    SC -->|signed URL upload| ST
    SC -->|sign in / up| AUTH

    EF -->|bypass RLS (trusted)| DB
    EF -->|service role| ST
    EF -->|verify JWT| AUTH
    EF -->|webhook HMAC| DB

    Client --> Edge
    Edge --> Supabase

    style Client fill:#ffe,stroke:#990;
    style Edge fill:#eef,stroke:#36f;
    style Supabase fill:#fef,stroke:#f3f;
```

## 7. Secrets Management (architecture rule)

- `supabaseAnonKey` — safe in browser (public).
- `supabaseServiceRoleKey` — **server-side only** (Edge Functions, Next.js Server Components). Never committed to git. Stored in Vercel Environment Variables and Supabase Dashboard.
- Gateway webhook secrets (HMAC) — server-side only, environment variables.
- **No secrets or credentials in seed data.** (Stage 8 rule)

## 8. Verification Status

| Decision | Status |
|----------|--------|
| Supabase as BaaS (PostgreSQL, Auth, Storage, Edge Functions, RLS) | Verified (DEC-001, Stage 1–7) |
| RLS with `auth.uid()` on user-owned tables | Verified (Stage 4/7) |
| profiles linked to auth.users(id) | Verified (Stage 4) |
| Guest checkout with buyer_id NULL | Verified (Stage 4) |
| Service role key for Edge Functions | Verified pattern; key management unverified |
| Realtime subscriptions | **Unverified** (not in Stage 1–7) |
| Specific client initialization code | **Unverified** (no code in Stage 8) |

---

*Document: 04-supabase-integration.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*