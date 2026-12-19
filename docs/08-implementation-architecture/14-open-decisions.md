# OBocas.com – Open Decisions

## 1. Purpose

This document lists decisions that require **explicit owner approval** before Stage 8 implementation is finalized and before Stage 9 begins. Each decision is marked with its impact and why it needs approval.

## 2. Decisions Requiring Approval

| # | Decision | Options | Impact | Approver |
|---|----------|---------|--------|----------|
| 1 | **Recipient identity verification** | None (bearer link only) / Optional 4-digit PIN / Email challenge / Login required | Security vs. convenience for gift recipients | Product owner |
| 2 | **Payment gateway per market** | Moyasar / Tap / HyperPay / Razorpay / other | KSA (SAR) and BD (BDT) acceptance; all compatibility unverified | Product owner + finance |
| 3 | **Email provider** | Supabase Email / SendGrid / other | Delivery reliability, cost, sender reputation | Product owner |
| 4 | **WhatsApp provider** | UltraMsg / Twilio / other / none | Delivery channel availability, cost | Product owner |
| 5 | **Authentication method** | Email/password only / Magic link / OTP / MFA | User onboarding friction, security | Product owner |
| 6 | **i18n library** | next-intl / react-intl / other | Translation loading, RTL support | Tech lead |
| 7 | **State management** | React Context / Zustand / other | Frontend complexity | Tech lead |
| 8 | **CI/CD platform** | GitHub Actions / Vercel CI / other | Deployment automation | Tech lead |
| 9 | **Domain registrar / DNS** | Vercel / external registrar / other | obocas.com ownership, DNS management | Product owner |
| 10 | **Monitoring / error tracking** | Sentry / Datadog / Vercel native / none | Observability coverage | Tech lead |
| 11 | **Archival method** | pg_cron / Edge Function scheduled / manual | Draft/order cleanup automation | Backend lead |
| 12 | **Realtime order status** | Supabase Realtime / polling / none | UX for order tracking | Product owner |

## 3. Verified vs Unverified Summary

| Area | Verified | Unverified |
|------|----------|------------|
| Tech stack | Next.js, Supabase, Vercel, TypeScript, Tailwind | i18n library, state library, testing tools |
| Auth | Supabase Auth, profiles linked to auth.users, RLS with auth.uid() | MFA, magic link, passwordless |
| Payments | Webhook HMAC + idempotency model, frontend never marks paid | Gateway selection, gateway compatibility, transaction fees |
| Delivery | Email + WhatsApp channels, QR = slug URL, no QR table | Email provider, WhatsApp provider |
| Security | Access slug hash-only, bearer link, no SECURITY DEFINER unless needed | Recipient identity verification, compliance implementation |
| Hosting | Vercel + Supabase | Domain registrar, monitoring tools |
| Cost | Three scenarios documented | Actual pricing, provider costs |

## 4. Stage 8 Compliance Checklist

- [x] No application code written
- [x] No SQL generated
- [x] Stage 1–7 documents not modified
- [x] No physical gift functionality
- [x] No unverified payment provider claims (all marked unverified)
- [x] No secrets or credentials exposed
- [x] No assumption that unapproved decisions are final
- [x] No unnecessary services or complicated architecture
- [x] Maintainable, secure, cost-effective design preferred
- [x] Architecture suitable for future expansion
- [x] One unified secure access token (link + QR), hash-only storage
- [x] Bearer-link security limitation explained
- [x] Recipient identity verification flagged as open decision (not OTP/login by default)
- [x] Language independent of market and currency
- [x] No payment integration or activation
- [x] Documentation saved under docs/08-implementation-architecture/

## 5. Next Step

**Await explicit owner approval of Stage 8.** Do not proceed to Stage 9 or begin coding until approved.

---

*Document: 14-open-decisions.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*