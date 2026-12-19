# OBocas.com – Operations & Support

## 1. Overview

Operations covers incident response, backups, support, and maintenance. OBocas.com uses managed services (Vercel + Supabase), so operational responsibilities are shared between the platform providers and the OBocas team.

## 2. Incident Response

| Severity | Example | Response Time | Owner |
|----------|---------|---------------|-------|
| Critical | Site down, payments failing | < 1 hour | On-call engineer |
| High | Gift delivery failing, webhook broken | < 4 hours | Backend engineer |
| Medium | Non-critical UI bug, slow page | < 1 business day | Frontend engineer |
| Low | Typo, minor styling issue | Next sprint | Any engineer |

**Incident process:** Detect → Triage → Mitigate → Root Cause → Post-mortem (unverified tooling/process)

## 3. Backups

| Data | Backup Strategy | Retention |
|------|----------------|-----------|
| PostgreSQL | Supabase managed backups (PITR on Pro tier) | Per Supabase plan |
| Supabase Storage | Versioning / backup (Supabase managed) | Per Supabase plan |
| Auth users | Supabase Auth managed | N/A |
| Application logs | Forwarded to logging service (unverified) | TBD |

**No production database changes** without a backup and rollback plan.

## 4. Support

| Channel | Who | Scope |
|---------|-----|-------|
| Customer support | OBocas support team (role: `support`) | Gift issues, delivery, refunds |
| Admin support | `market_admin`, `super_admin` | User management, platform issues |
| Platform support | Supabase / Vercel | Infrastructure, platform outages |

**Support roles:** `super_admin`, `market_admin`, `support` (from Stage 4 RBAC schema).

## 5. Maintenance Tasks

| Task | Frequency | Owner |
|------|-----------|-------|
| Review gift_access_logs for anomalies | Weekly | Support / security |
| Archive drafts inactive 30+ days | Weekly (automated via Edge Function/cron) | Backend |
| Review payment_transactions for failed webhooks | Daily | Backend / finance |
| Rotate secrets (gateway keys, service role key) | Quarterly | Security |
| Review RLS policies | Quarterly | Security |
| Check delivery success rates | Weekly | Support |

## 6. Data Lifecycle (from Stage 4/7)

| Data Type | Retention | Action |
|-----------|-----------|--------|
| Draft gift_instances | 30 days inactivity | Soft delete / archive |
| Abandoned pending orders | 7 days | Archive / delete |
| Published gift_instances | Indefinitely | Retain |
| payment_transactions | 7 years | Retain (audit) |
| gift_access_logs | TBD | Review periodically |
| admin_activity_logs | TBD | Review periodically |

**Soft deletes** via `deleted_at` column. `pg_cron` or Edge Function for archival (unverified which approach).

## 7. Rollback Procedure

1. Revert application code via Vercel rollback (instant)
2. Database migrations: forward-only; rollback via new migration if needed
3. Seed data: never modified in production
4. No destructive operations without explicit approval

## 8. Verification Status

| Decision | Status |
|----------|--------|
| Incident severity levels | Proposed; unverified |
| Backup strategy (Supabase managed) | Verified feature; retention unverified |
| Support roles from RBAC | Verified (Stage 4) |
| Data lifecycle retention rules | Verified (Stage 4/7, 15-data-lifecycle) |
| Archival method (pg_cron vs Edge Function) | **Unverified** |
| On-call rotation / paging | **Unverified** |

---

*Document: 13-operations-support.md*  
*Version: 1.0*  
*Stage: 8 – Implementation Architecture*