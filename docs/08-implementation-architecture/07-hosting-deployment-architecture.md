# OBocas.com – Hosting & Deployment Architecture

## 1. Overview

OBocas.com is hosted on **Vercel** (frontend) with **Supabase** as the backend-as-a-service. No self-managed servers. Deployments are triggered by Git pushes to the main branch.

## 2. Hosting Map

| Component | Provider | Purpose | Verified? |
|-----------|----------|---------|-----------|
| Frontend (Next.js) | Vercel | App Router, edge functions, CDN | Verified (Stage 1–7) |
| Backend (BaaS) | Supabase | PostgreSQL, Auth, Storage, Edge Functions | Verified (Stage 1–7) |
| DNS / Domain | Vercel / external | obocas.com | **Unverified** (registrar TBD) |
| Email | Supabase Email / SendGrid | Transactional gift delivery | **Unverified** (provider TBD) |
| WhatsApp | TBD | Gift delivery deep links | **Unverified** (provider TBD) |

## 3. Environments

| Environment | Purpose | Branch | Data |
|-------------|---------|--------|------|
| Development | Local dev + local Supabase (Docker) | feature branches | Local seed data |
| Staging | Pre-production verification | `staging` | Staging seed data (no real PII) |
| Production | Live site | `main` | Real user data |

**No production database changes** during development. Migrations run against local/staging first.

## 4. CI/CD Pipeline (architecture)

1. Push to feature branch → Vercel preview deployment
2. PR opened → automated checks (lint, type-check, build)
3. PR approved → merge to `main`
4. `main` push → Vercel production deployment
5. Supabase migrations applied to staging/production separately (not part of Vercel build)

## 5. Domain

- Production: `obocas.com`
- Vercel preview: automatic preview URLs per PR
- **Domain registrar and DNS configuration unverified.**

## 6. Deployment Diagram (Diagram 8)

```mermaid
flowchart LR
    subgraph Dev[Developer Local]
    L[Local Dev\nNext.js + Supabase Local CLI]
    end

    subgraph Git[GitHub]
    Repo[Repository\nmain · staging · feature branches]
    end

    subgraph CI[CI/CD]
    Pipeline[GitHub Actions / Vercel CI\nlint · type-check · build · preview]
    end

    subgraph Vercel[Vercel Hosting]
    Preview[Preview Deployments\n(per PR)]
    Prod[Production\nobocas.com]
    CDN[Vercel Edge CDN]
    end

    subgraph Supabase[Supabase Platform]
    LocalSupa[Supabase Local (Docker)]
    StagingSupa[Staging Project]
    ProdSupa[Production Project]
    end

    L -->|push| Repo
    Repo -->|PR| CI
    CI -->|preview deploy| Preview
    CI -->|merge to main| Prod
    Prod --> CDN
    CDN -->|API| ProdSupa
    L --> LocalSupa
    Repo -->|migrations| StagingSupa
    StagingSupa -->|promote| ProdSupa

    style Dev fill:#efe,stroke:#393;
    style Git fill:#efe,stroke:#393;
    style CI fill:#eef,stroke:#36f;
    style Vercel fill:#fef,stroke:#f3f;
    style Supabase fill:#fef,stroke:#f3f;
```

## 7. Environment Variables (architecture rule)

| Variable | Where | Secret? |
|----------|-------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Vercel + local | No (public) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Vercel + local | No (public) |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel (server only) | **Yes** |
| Gateway webhook secrets | Vercel (server only) | **Yes** |
| Email provider API key | Vercel (server only) | **Yes** |
| WhatsApp provider API key | Vercel (server only) | **Yes** |

**No secrets committed to git.** All secrets in Vercel Environment Variables / Supabase Dashboard.

## 8. Verification Status

| Decision | Status |
|----------|--------|
| Vercel for Next.js hosting | Verified (Stage 1–7) |
| Supabase as BaaS backend | Verified (Stage 1–7) |
| Three environments (dev/staging/prod) | Verified pattern; tooling unverified |
| CI/CD via GitHub Actions / Vercel CI | **Unverified** |
| Domain registrar (obocas.com) | **Unverified** |
| Email/WhatsApp provider | **Unverified** |
| Supabase Local CLI for dev | **Unverified** |

---

*Document: 07-hosting-deployment-architecture.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*