# OBocas.com – Stage 8: Implementation Architecture

This directory contains the Stage 8 Implementation Architecture documentation for OBocas.com.

## Purpose

Stage 8 translates the approved Stage 1–7 artifacts (PRD, User Journey, Data Flow Diagrams, Database Schema Design, ERD, SQL DDL, and Test Data/DQL Testing) into an implementation-ready architecture. It defines:

- How the frontend, backend, and Supabase backend-as-a-service interact
- Where each external service (payment gateway, email, WhatsApp, hosting) fits
- Security boundaries, bearer-link limitations, and recipient identity verification requirements
- Cost scenarios and open decisions requiring owner approval

## Stage 8 Rules (verbatim from Stage 8 requirements)

- **Do not write application code.** This directory contains architecture documentation only.
- **Do not generate SQL.** No CREATE TABLE, ALTER, migration, or seed statements.
- **Do not modify Stage 1–7 documents.**
- **Do not add physical gift functionality.** OBocas.com is strictly a digital gift store.
- **Do not invent payment providers, prices, or technical capabilities.** Mark unverified information as unverified.
- **Do not expose secrets or credentials.**
- **Do not assume unapproved technical decisions are final.**
- **Do not create unnecessary services or complicated architecture.** Prefer maintainable, secure, cost-effective design.
- **Keep the architecture suitable for future expansion.**
- **One unified secure access token** for the private gift link and QR code. Raw tokens must not be stored in the database; only token hashes.
- **Explain the bearer-link security limitation.** Recipient identity verification requires an additional decision — do not silently assume OTP or login verification.
- **Language selection remains independent of market and currency selection.**
- **Do not integrate or activate any payment service in this stage.**
- **Wait for explicit approval before Stage 9.** Do not proceed to Stage 9 or begin coding.

## Documentation Structure

```
docs/08-implementation-architecture/
├── README.md                      # This file
├── 01-architecture-overview.md    # High-level architecture, tech stack, system components
├── 02-frontend-architecture.md    # Next.js App Router, i18n, RTL, components, state
├── 03-backend-architecture.md     # Edge Functions, service modules, business logic
├── 04-supabase-integration.md     # Auth, Storage, Edge Functions, RLS, client setup
├── 05-payment-integration.md      # Gateway evaluation, webhook verification, idempotency
├── 06-email-delivery-architecture.md  # Supabase Email/SendGrid, WhatsApp delivery
├── 07-hosting-deployment-architecture.md  # Vercel, environments, CI/CD, domains
├── 08-security-architecture.md    # RLS, auth, bearer-link limitation, PIN, secrets
├── 09-monitoring-observability.md # Logging, metrics, alerts, error tracking
├── 10-cost-analysis.md            # Free/MVP, Recommended production, Future scalable
├── 11-performance-scalability.md  # CDN, caching, edge, performance targets
├── 12-development-workflow.md     # Git, branches, PR, testing, local dev
├── 13-operations-support.md       # Ops, support, incident, backups
└── 14-open-decisions.md           # Open decisions requiring owner approval
```

## Mermaid Diagrams

Eight diagrams are embedded across the architecture documents:

| # | Diagram | Location |
|---|---------|----------|
| 1 | Overall system architecture | 01-architecture-overview.md |
| 2 | Frontend ↔ Backend communication | 02-frontend-architecture.md |
| 3 | Supabase integration | 04-supabase-integration.md |
| 4 | Digital gift creation & publishing | 02-frontend-architecture.md / 03-backend-architecture.md |
| 5 | Payment & order processing | 05-payment-integration.md |
| 6 | Private gift link / QR access | 08-security-architecture.md |
| 7 | Email & digital delivery | 06-email-delivery-architecture.md |
| 8 | Deployment architecture | 07-hosting-deployment-architecture.md |

## Verified vs Unverified Decisions

Throughout this stage, each technical decision is marked **Verified** (grounded in Stage 1–7 approved artifacts) or **Unverified** (requires external confirmation before implementation). Payment gateway compatibility is explicitly marked unverified per Stage 8 rules.

## Scope Boundaries

- **In scope:** Digital gift templates, gift instances, orders, payments (architecture only), digital delivery (email/WhatsApp/QR), localization (AR/EN/BN), markets (KSA/BD), auth, RLS, hosting, deployment, monitoring, cost.
- **Out of scope:** Physical products, inventory, warehouse, shipping, courier, physical fulfillment, application code, SQL migrations, payment integration/activation, Stage 9 implementation.

## Next Step

Await explicit owner approval of Stage 8 before proceeding to Stage 9 (implementation/coding).

---

*Document: README.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*