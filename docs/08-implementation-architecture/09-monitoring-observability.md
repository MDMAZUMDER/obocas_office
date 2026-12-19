# OBocas.com – Monitoring & Observability

## 1. Overview

Monitoring covers the frontend (Vercel), backend (Supabase), and external services (payment gateways, email, WhatsApp). No application servers are self-managed, so monitoring relies on platform-provided logs and metrics plus custom application logging in Edge Functions.

## 2. Monitoring Layers

| Layer | Tool / Source | What's Monitored | Verified? |
|-------|--------------|------------------|-----------|
| Frontend | Vercel Analytics, Next.js logs | Page loads, errors, Core Web Vitals | **Unverified** |
| Backend | Supabase Dashboard logs | Edge Function execution, DB errors, Auth events | **Unverified** |
| Database | Supabase metrics | Query performance, RLS policy hits, connection usage | **Unverified** |
| Payments | Gateway dashboards + webhook logs | Webhook success/failure, idempotency duplicates | **Unverified** |
| Delivery | Email/WhatsApp provider logs | Delivery success/failure rates | **Unverified** |
| Access | `gift_access_logs` table | Gift link views, IP addresses, user agents | Verified (table exists) |

## 3. Logging

### 3.1 Edge Function Logs
- `payment-webhook`: webhook received, HMAC result, idempotency result, order state change
- `generate-qr`: QR generation success/failure
- `send-delivery`: email/WhatsApp send success/failure, recipient, channel
- `archive-drafts`: drafts archived/deleted count

### 3.2 Database Logs
- `payment_events`: raw webhook events for audit
- `gift_access_logs`: every gift link view (access_method, ip_address, user_agent)
- `admin_activity_logs`: admin actions (actor_id, action_type, details jsonb)

### 3.3 What Is NOT Logged (security rule)
- Raw access slugs (tokens) — never logged
- Payment card data — OBocas does not handle cards directly
- Secrets or credentials — never logged

## 4. Alerts (proposed, unverified)

| Alert | Condition | Severity | Status |
|-------|-----------|----------|--------|
| Webhook failure rate | >5% of webhooks fail HMAC verification | High | **Unverified** |
| Delivery failure rate | >5% of email/WhatsApp deliveries fail | Medium | **Unverified** |
| Gift access anomaly | Unusual spike in gift link views from one IP | Medium | **Unverified** |
| Failed payments | Payment webhook marked failed | Medium | **Unverified** |

## 5. Error Tracking

- Frontend errors captured via Vercel / Next.js error boundaries
- Edge Function errors captured via Supabase Edge Function logs
- Database errors via Supabase metrics
- No dedicated error tracking service (e.g., Sentry) assumed — **unverified**

## 6. Verification Status

| Decision | Status |
|----------|--------|
| `gift_access_logs` table for access auditing | Verified (Stage 4 migration 0006) |
| `admin_activity_logs` for admin audit | Verified (Stage 4 migration 0010) |
| `payment_events` for webhook audit | Verified (Stage 4 migration 0007) |
| Specific monitoring tools (Sentry, Datadog, etc.) | **Unverified** |
| Alert thresholds and notification channels | **Unverified** |
| Uptime monitoring / status page | **Unverified** |

---

*Document: 09-monitoring-observability.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*