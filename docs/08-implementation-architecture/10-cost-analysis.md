# OBocas.com – Cost Analysis

## 1. Overview

Three cost scenarios are documented: **Free/MVP**, **Recommended Production**, and **Future Scalable**. All costs are estimates based on public pricing for Supabase, Vercel, and typical gateway/email/WhatsApp providers. Actual costs must be confirmed with each provider — **pricing and provider compatibility are unverified**.

## 2. Assumptions

- Monthly active users: varies by scenario
- Gift instances: varies by scenario
- Storage: gift media and template assets (image/file uploads)
- Email/WhatsApp: per-message pricing
- Payment gateway: per-transaction fees (percentage + fixed)
- No self-managed servers (Supabase + Vercel only)

## 3. Scenario 1 — Free / MVP

| Component | Estimate (per month) | Notes |
|-----------|---------------------|-------|
| Supabase (Free tier) | $0 | 500 MB DB, limited Edge Function invocations |
| Vercel (Hobby) | $0 | Next.js hosting, bandwidth limits |
| Domain | ~$10–15/year | obocas.com (registrar TBD) |
| Email | $0–$10 | Depends on provider free tier |
| WhatsApp | $0–$20 | Depends on provider free tier |
| Payment gateway | Per-transaction only | No monthly fee; % + fixed per transaction |
| **Total (fixed)** | **~$0–$30** | Plus per-transaction fees |

**Limitations:** Supabase free tier limits may restrict concurrent users, storage, and Edge Function invocations. Suitable for validation and low-volume usage.

## 4. Scenario 2 — Recommended Production

| Component | Estimate (per month) | Notes |
|-----------|---------------------|-------|
| Supabase (Pro) | $25–$50 | 8 GB+ DB, unlimited Edge Functions (within limits), PITR |
| Vercel (Pro) | $20 | Team features, preview deployments, analytics |
| Domain | ~$1–2/month | Amortized |
| Email | $10–$50 | Depends on volume and provider |
| WhatsApp | $20–$100 | Depends on volume and provider |
| Payment gateway | Per-transaction | % + fixed per transaction (provider unverified) |
| **Total (fixed)** | **~$75–$222** | Plus per-transaction and per-message fees |

**Suitable for:** Launch in KSA and BD with moderate volume, trilingual support, RLS security, email + WhatsApp delivery.

## 5. Scenario 3 — Future Scalable

| Component | Estimate (per month) | Notes |
|-----------|---------------------|-------|
| Supabase (Team/Enterprise) | $100–$500+ | Higher DB limits, priority support, custom SLAs |
| Vercel (Enterprise) | Custom | Negotiated |
| Domain + DNS | ~$2/month | Premium DNS |
| Email | $50–$200+ | Volume-based |
| WhatsApp | $100–$500+ | Volume-based |
| Payment gateway | Per-transaction | Volume discounts possible (unverified) |
| Monitoring / observability | $50–$200 | Dedicated error tracking, uptime, alerts |
| **Total (fixed)** | **~$300–$1,400+** | Plus per-transaction and per-message fees |

**Suitable for:** High volume, multiple markets, compliance requirements (GDPR/SAMA/PDPA), dedicated support.

## 6. Cost Drivers

| Driver | Impact |
|--------|--------|
| Monthly active users | Supabase DB connections, Auth MAU |
| Gift instances created | Storage for media assets, delivery messages |
| Email/WhatsApp volume | Per-message costs scale linearly |
| Payment volume | Per-transaction fees scale with GMV |
| Media file size | Storage costs for gift/template assets |
| Edge Function invocations | Webhook + QR + delivery triggers |

## 7. Cost-Saving Measures

- Use Supabase free tier for MVP; upgrade only when limits approached
- Optimize media asset sizes (compress images before upload to Supabase Storage)
- Batch delivery where possible
- Cache templates and translations at the edge (Vercel CDN)
- Monitor idempotency duplicates to avoid duplicate gateway fees

## 8. Unverified Items

| Item | Why Unverified |
|------|----------------|
| Exact Supabase tier pricing | Pricing changes; contact Supabase |
| Exact Vercel Pro pricing | Vercel pricing may vary |
| Email provider cost | Provider not selected |
| WhatsApp provider cost | Provider not selected |
| Payment gateway transaction fees | Gateway not selected; per-market rates unknown |
| Domain registrar cost | Registrar not selected |

---

*Document: 10-cost-analysis.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*