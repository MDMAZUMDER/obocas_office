# OBocas.com – Database Architecture Principles

---

## 1. Core Principles

- **Digital-Only:** Platform strictly supports digital gift creation, customization, purchase, publication, and delivery. No physical products or fulfillment.
- **Supabase-Native:** Optimized for Supabase PostgreSQL, leveraging Row Level Security (RLS) for data isolation and security.
- **Relational Integrity:** Normalized structure with rigorous use of referential integrity (Foreign Keys, Cascade options).
- **Market/Currency/Language Independence:** Modular localization supporting AR, EN, BN (languages) and KSA (SAR)/BD (BDT) (markets).
- **Security First:** PII/Financial data is protected via RLS; secrets are handled by Vault (external to DB schema).
- **Auditability:** All critical actions (admin, financial, gift revocation) logged via `audit_logs`.
- **Scalability:** UUID primary keys, JSONB for flexible configuration (e.g., personalization fields), indexed foreign keys.
- **Naming Conventions:** snake_case (tables: plural, columns: singular/meaningful), PK: `id` (uuid), FK: `[table]_id` (uuid), Timestamps: `created_at`, `updated_at`.

---

## 2. ID Strategy
- **Primary Keys:** `uuid` (v4) for all tables.
- **Indexing:** All Foreign Keys are indexed by default.

---

## 3. Data Types
- **Timestamps:** `timestamptz` for all time-based fields.
- **Money/Price:** `decimal` or `numeric` (e.g., `DECIMAL(12, 2)`) to avoid floating-point errors.
- **Config/Metadata:** `jsonb` for extensible schema definitions and non-relational configuration.

---

*Document: 01-database-architecture.md*  
*Version: 1.0*  
*Stage: 4 – Database Schema Design*