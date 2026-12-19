# OBocas.com – Payment Integration Architecture

## 1. Overview

Payment integration is **architected but not integrated or activated** in Stage 8 (Stage 8 rule). This document defines how payments will connect, the verification model, and the gateway evaluation. All gateway compatibility claims are **unverified** until confirmed with each provider.

## 2. Core Verification Rules (verified from Stage 1–7)

| Rule | Source |
|------|--------|
| Frontend never marks orders as paid | Stage 4/7, DFD purchase flow |
| Payment confirmed only via verified webhook (HMAC + idempotency) | Stage 4/7 |
| `payment_transactions.verified_via_hmac` records verification | Stage 4 schema |
| `idempotency_key` UNIQUE on orders to prevent double-processing | Stage 4 schema |
| `payment_intent_id` UNIQUE on orders | Stage 4 schema |
| `raw_response jsonb` stored for audit | Stage 4 schema |
| No payment integration/activation in Stage 8 | Stage 8 rule |

## 3. Payment State Machine (verified)

```
pending → processing → paid
pending → cancelled
paid → refunded
processing → failed (webhook failure)
```

- `pending`: Order created, payment not yet initiated
- `processing`: Payment initiated, awaiting webhook
- `paid`: Verified webhook received (HMAC + idempotent)
- `cancelled`: Order cancelled before payment
- `refunded`: Paid order refunded (gateway refund, webhook-confirmed)
- `failed`: Payment failed (webhook or gateway error)

## 4. Gateway Evaluation (all compatibility UNVERIFIED)

| Gateway | Markets | Currencies | Status | Notes |
|---------|---------|------------|--------|-------|
| Moyasar | KSA (claimed) | SAR | **Unverified** | Saudi-focused gateway; compatibility with OBocas integration not confirmed |
| Tap Payments | KSA / regional (claimed) | SAR, BDT | **Unverified** | Regional gateway; BDT support unconfirmed |
| HyperPay | KSA / regional (claimed) | SAR, BDT | **Unverified** | Regional gateway; integration effort unconfirmed |
| Razorpay | BD (claimed) | BDT | **Unverified** | India/Bangladesh-focused; KSA support unconfirmed |

**Rule:** Do not invent payment provider availability or claim a provider is compatible without verification. Mark all as **unverified**.

## 5. Webhook Flow (architecture)

```mermaid
sequenceDiagram
    participant C as Customer
    participant PG as Payment Gateway
    participant EF as Edge Function `payment-webhook`
    participant DB as PostgreSQL + RLS
    participant GI as Gift Instance

    autonumber

    C->>PG: Complete payment
    PG->>EF: Webhook POST (transaction + signature)
    EF->>EF: Verify HMAC signature (server-side secret)
    EF->>EF: Check idempotency key (reject duplicates)
    alt HMAC valid + idempotent
        EF->>DB: UPDATE orders → paid (set paid_at)
        EF->>DB: UPDATE gift_instances → published
        EF->>DB: INSERT payment_transactions (success, verified_via_hmac=true)
        EF->>GI: Trigger QR generation + delivery (async)
        EF-->>PG: 200 OK
    else Invalid or duplicate
        EF-->>PG: 400 / 200 (no side effects)
    end

    note over EF, DB: Frontend never marks orders paid.\nOnly verified webhook (HMAC + idempotency) transitions state.
```

### Text flow (summary)

Customer pays on gateway → Gateway sends webhook POST → Edge Function `payment-webhook` → Verify HMAC + idempotency → Update orders to paid, gift_instances to published → Insert payment_transactions → Trigger QR + delivery

**Never trust:** client-side "payment success" signals, redirect URLs, or frontend state. Only the verified webhook transitions an order to `paid`.

## 6. Idempotency

- Each order has a unique `idempotency_key`.
- Webhook handler checks whether `idempotency_key` has been processed before applying state changes.
- Duplicate webhooks for the same key are acknowledged (200) without side effects.

## 7. Verification Status

| Decision | Status |
|----------|--------|
| Webhook HMAC + idempotency verification model | Verified (Stage 4/7) |
| Frontend never marks orders paid | Verified (Stage 4/7) |
| Payment state machine (pending/processing/paid/cancelled/refunded) | Verified (Stage 4 schema) |
| Moyasar for KSA/SAR | **Unverified** |
| Tap Payments for KSA/BD | **Unverified** |
| HyperPay for KSA/BD | **Unverified** |
| Razorpay for BD/BDT | **Unverified** |
| Specific gateway API integration | **Unverified** (not in Stage 8) |

---

*Document: 05-payment-integration.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*