# OBocas.com – Development Workflow

## 1. Overview

Development follows a staged process. Stage 8 is documentation only. Stage 9 (implementation/coding) awaits explicit approval. No application code or SQL is written in Stage 8.

## 2. Version Control

| Element | Practice |
|---------|----------|
| Repository | GitHub (assumed; unverified) |
| Branching | `main` (production), `staging` (pre-prod), feature branches |
| Pull requests | Required for all changes to `main` and `staging` |
| Code review | Required before merge (reviewer TBD) |
| Commits | Conventional commit style (suggested; unverified) |

## 3. Environments

| Environment | Purpose | Data |
|-------------|---------|------|
| Local development | Developer machine + Supabase Local CLI | Local seed data |
| Staging | Pre-production verification | Staging seed data (no real PII) |
| Production | Live site | Real user data |

**No production database changes** during development.

## 4. Development Steps (Stage 9, future)

When Stage 8 is approved:

1. Set up local Supabase (Docker) + Next.js project
2. Run existing migrations (0001–0015) against local database
3. Implement frontend pages per 02-frontend-architecture.md
4. Implement Edge Functions per 03-backend-architecture.md
5. Configure RLS policies per 04-supabase-integration.md
6. Integrate payment gateway webhook per 05-payment-integration.md (after provider selection)
7. Configure email/WhatsApp delivery per 06-email-delivery-architecture.md
8. Deploy to staging, then production per 07-hosting-deployment-architecture.md

## 5. Testing Strategy

| Test Type | Scope | Tools |
|-----------|-------|-------|
| Unit | Frontend components, Edge Function logic | Vitest / Jest (unverified) |
| Integration | Frontend + Supabase, webhook flow | Playwright / Cypress (unverified) |
| RLS security | Policy enforcement per user role | SQL + Supabase client |
| Payment | Webhook HMAC + idempotency (sandbox) | Gateway sandbox (unverified) |
| Delivery | Email/WhatsApp send/receive | Provider sandbox (unverified) |

## 6. Definition of Done (Stage 8)

- [x] 14 documentation files created under docs/08-implementation-architecture/
- [x] 8 Mermaid diagrams embedded
- [x] All Stage 8 rules respected (no code, no SQL, no physical gifts, no unverified payment claims)
- [x] Verified vs unverified decisions clearly marked
- [x] Three cost scenarios documented
- [x] Open decisions listed for owner approval
- [ ] Explicit owner approval of Stage 8 (pending)
- [ ] No Stage 9 work started (pending)

## 7. Verification Status

| Decision | Status |
|----------|--------|
| GitHub as repository | **Unverified** |
| Vercel CI/CD integration | **Unverified** |
| Supabase Local CLI for dev | **Unverified** |
| Testing frameworks | **Unverified** |
| Stage 8 completion | Verified (this documentation set) |

---

*Document: 12-development-workflow.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*