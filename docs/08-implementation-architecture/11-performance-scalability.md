# OBocas.com – Performance & Scalability

## 1. Performance Targets

| Metric | Target | Verified? |
|--------|--------|-----------|
| Page load (home / template gallery) | < 2 seconds | **Unverified** |
| Gift viewer load (/g/[slug]) | < 1.5 seconds | **Unverified** |
| Checkout flow | < 3 seconds | **Unverified** |
| Webhook processing | < 5 seconds | **Unverified** |
| Email/WhatsApp delivery | < 30 seconds after publish | **Unverified** |

## 2. Scalability Strategy

| Area | Approach |
|------|----------|
| Frontend | Vercel Edge Network (CDN) serves static pages globally |
| Database | Supabase PostgreSQL with connection pooling; RLS policies indexed |
| Auth | Supabase Auth scales with user base |
| Storage | Supabase Storage with CDN for media assets |
| Edge Functions | Auto-scaling with request volume |
| Media delivery | Signed URLs via Supabase Storage CDN |

## 3. Caching

| Layer | What | TTL | Verified? |
|-------|------|-----|-----------|
| Browser | Static assets, translations | Long | **Unverified** |
| Vercel Edge | Template gallery, public pages | Short/medium | **Unverified** |
| Database | Frequently accessed templates, countries, languages | Query-dependent | **Unverified** |

## 4. Concurrency

- **Guest checkout:** No auth bottleneck; order created with `buyer_id = NULL`
- **Authenticated checkout:** Supabase Auth session per user
- **Webhook processing:** Idempotency key prevents duplicate processing under concurrent webhooks
- **Gift viewing:** Public bearer link; no session required, scales with read replicas (Supabase managed)

## 5. Bottlenecks (anticipated, unverified)

| Bottleneck | Mitigation |
|------------|------------|
| Edge Function cold starts | Keep functions small; minimize dependencies |
| DB connection limits | Supabase connection pooling |
| Media upload size | Client-side compression; signed URL direct upload |
| Webhook retries | Idempotency key; graceful duplicate handling |
| SMS/WhatsApp rate limits | Provider rate limits (unverified) |

## 6. Future Scalability Considerations

- **Multi-region:** Supabase regional deployment (currently unverified)
- **CDN for gift media:** Supabase Storage CDN (unverified configuration)
- **Realtime order status:** Supabase Realtime (future, unverified)
- **Additional markets:** Add countries/languages/currencies via seed data (schema supports this)
- **Additional payment gateways:** Add gateway-specific webhook handlers (architecture supports; integration unverified)

## 7. Verification Status

| Decision | Status |
|----------|--------|
| Performance targets (load times) | **Unverified** — targets to be validated in testing |
| Vercel Edge CDN for frontend | Verified pattern; configuration unverified |
| Supabase connection pooling | Verified feature; tuning unverified |
| Idempotency for webhook concurrency | Verified (Stage 4 schema) |
| Public bearer link scaling | Verified (no auth required) |
| Multi-region / Realtime / additional markets | **Unverified** (future) |

---

*Document: 11-performance-scalability.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*