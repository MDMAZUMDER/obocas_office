# OBocas – Digital Gift Store

> [Deploy OBocas Office](DEPLOYMENT.md) — Create and share free digital cards in English, Arabic or Bengali. Run npm ci and npm run dev with Node.js 24. The architecture below also describes future commercial features.

[![Repository Status](https://img.shields.io/badge/Status-Architecture%20%26%20Design%20Complete-success)](https://github.com/MDMAZUMDER/obocas)
[![Database](https://img.shields.io/badge/Database-Supabase%20PostgreSQL%2015-3ECF8E?logo=supabase)](https://supabase.com)
[![Target Markets](https://img.shields.io/badge/Markets-KSA%20%7C%20BD-blue)](#target-markets--localization)
[![Languages](https://img.shields.io/badge/Languages-AR%20%7C%20EN%20%7C%20BN-orange)](#target-markets--localization)
[![Currencies](https://img.shields.io/badge/Currencies-SAR%20%7C%20BDT-green)](#target-markets--localization)
[![Scope](https://img.shields.io/badge/Scope-Digital%20Gifts%20Only-purple)](#strict-business-scope)

---

## Overview

**OBocas** (`obocas.com`) is a dedicated, interactive digital gift platform designed to transform digital gifting into a memorable, emotionally resonant experience. Unlike standard transactional platforms, OBocas empowers senders to curate personalized, multi-step digital gift unboxing experiences featuring interactive animations, multimedia messages, customized reveals, and optional monetary or digital value.

The platform is purpose-built to serve cross-border and local gifting needs across two primary markets: **Saudi Arabia (KSA)** and **Bangladesh (BD)**, featuring full trilingual localization (Arabic, English, Bengali) and dual-currency handling (SAR and BDT).

---

## Strict Business Scope

> **Important Architectural Boundary:**  
> OBocas is **strictly a digital gift platform**. It does **not** sell, warehouse, ship, fulfill, or manage physical goods, inventory, courier logistics, or return shipments.

### In Scope (Digital Gifting Platform)
* **Interactive Digital Gift Experiences:** Customizable unboxing themes, reveal animations, scratch-off reveals, multimedia attachments (video, voice, images), and personal greeting messages.
* **Instant & Scheduled Digital Delivery:** Private link generation, dynamic QR codes, recipient email notifications, and optional WhatsApp dispatch.
* **Multi-Currency & Market Pricing:** Independent base currency handling for Saudi Riyal (**SAR**) and Bangladeshi Taka (**BDT**) with localized tax/VAT computation.
* **Independent Trilingual Localization:** Arabic (**AR** RTL), English (**EN** LTR), and Bengali (**BN** LTR), decoupled from geographical location or currency selection.
* **High-Entropy Bearer Link Security:** Nonce/token-hashed access control, optional PIN protection, rate limiting, and comprehensive Row Level Security (RLS) enforcement.

### Explicitly Out of Scope
* ❌ Physical e-commerce, warehousing, and inventory management.
* ❌ Physical parcel delivery, courier tracking, and freight shipping.
* ❌ Physical product returns, exchanges, or physical warranties.

---

## Target Markets & Localization

OBocas operates with an architectural principle: **Language selection is strictly decoupled from market and currency selection.** A user in Riyadh may navigate in Bengali and pay in SAR, while an expatriate in Dhaka may browse in English or Arabic.

| Market | Default Currency | Minor Unit Ratio | Localized Taxes | Default Writing Direction | Supported Languages |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Saudi Arabia (KSA)** | `SAR` (Saudi Riyal) | 100 Halalas | 15% VAT (ZATCA compliant model) | Right-to-Left (RTL) for Arabic | Arabic (`ar`), English (`en`), Bengali (`bn`) |
| **Bangladesh (BD)** | `BDT` (Bangladeshi Taka) | 100 Poisha | Applicable digital services VAT/tax | Left-to-Right (LTR) for Bengali & English | Bengali (`bn`), English (`en`), Arabic (`ar`) |

* **Internationalization Engine:** Next.js App Router subpath routing (`/[locale]/...`) supporting bidirectional styling (Tailwind RTL plugins, dynamic CSS logical properties).

---

## Core Product Features

1. **Digital Gift Creation & Customization:**
   * Pre-designed interactive templates (Celebration, Birthday, Romance, Eid, Corporate, Custom).
   * Rich media personalization: custom greeting text, embedded video/audio notes, and customized animations.
2. **Instant & Scheduled Private Reveals:**
   * Real-time gift link generation immediately upon payment capture.
   * Scheduled reveal timing based on recipient's local timezone.
3. **Multi-Channel Dispatch:**
   * Scannable high-resolution dynamic QR code generation.
   * Direct recipient email delivery via transactional mail services.
   * WhatsApp message dispatch sharing high-entropy private unboxing links.
4. **Interactive Recipient Unboxing Experience:**
   * Zero-friction access: Recipients do not require account creation to unwrap their gift.
   * Interactive reveal mechanisms (scratch cards, animated envelope opening, countdown clocks).
   * Recipient "Thank You" reaction recording and sender notification.
5. **Secure Order & Transaction Ledger:**
   * Strict audit logs, idempotent payment webhook handling, and cryptographic token verification.

---

## Technology Stack

| Layer | Technology | Purpose & Rationale |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router, React, TypeScript)** | High-performance SSR/SSG, localized routing, edge-ready rendering. |
| **Styling & UI** | **Tailwind CSS + Tailwind RTL** | Rapid utility-first styling with native bidirectional layout support. |
| **Backend & BaaS** | **Supabase** | Managed PostgreSQL database, built-in Auth, Storage, Edge Functions, and RLS. |
| **Database** | **PostgreSQL 15 (Supabase Hosted)** | ACID-compliant relational schema, JSONB template attributes, UUIDv4 keys. |
| **Storage Engine** | **Supabase Storage** | S3-compatible asset storage for gift media, sound clips, and generated QR codes. |
| **Edge Functions** | **Supabase Deno Edge Functions** | Serverless endpoints for secure token verification, webhooks, and notifications. |
| **Hosting Platform** | **Vercel** | Global edge network with native continuous deployment from GitHub. |
| **Security & Isolation** | **PostgreSQL Row Level Security (RLS)** | Kernel-level tenant data isolation enforced directly at the SQL layer. |

---

## Repository Structure

```text
obocas/
├── .gitignore                                  # Git exclusion configuration for build, environment, and system files
├── README.md                                   # Root project specification and orientation
├── docs/                                       # Stages 0–8 Comprehensive Architecture Documentation
│   ├── 00-project-overview/                    # Vision, executive summary, master decisions (DEC-001–DEC-007)
│   ├── 01-requirements/                        # PRD, functional/non-functional specs, traceability matrix
│   ├── 02-user-journeys/                       # Customer, recipient, and admin journey maps
│   ├── 03-data-flow-diagrams/                  # Level-0 to Level-2 visual DFDs and boundary definitions
│   ├── 04-database-schema-design/              # Relational schema specifications, constraints, and audit models
│   ├── 05-entity-relationship-diagrams/        # Detailed ER diagrams, cardinality, and data dictionaries
│   ├── 06-sql-ddl/                             # SQL execution plans, rollback scripts, and validation reports
│   ├── 07-testing/                             # Test data dictionaries, DQL test plans, and performance benchmarks
│   └── 08-implementation-architecture/         # Frontend, backend, security, deployment, and cost architecture
└── supabase/                                   # Database Migrations and SQL Test Suites
    ├── migrations/                             # 10 Executable SQL migration files
    │   ├── 0001_extensions.sql                # UUID and crypto extensions
    │   ├── 0002_enums.sql                     # System enums (order status, gift status, currency, roles)
    │   ├── 0003_profiles.sql                  # User profile and identity tables
    │   ├── 0004_templates.sql                 # Digital gift templates and categories
    │   ├── 0005_gift_instances.sql            # Customized gift records and access hashes
    │   ├── 0006_orders.sql                    # Order and transactional ledger tables
    │   ├── 0007_payments.sql                  # Multi-currency payment and webhook tracking
    │   ├── 0008_notifications.sql             # Delivery dispatch queues (Email, WhatsApp)
    │   ├── 0013_rls_policies.sql              # Strict Row Level Security policies
    │   └── 0015_seed_data.sql                 # Seed fixtures for templates, categories, and test profiles
    └── tests/                                  # 16 Comprehensive SQL test suites
        ├── 01-test-users.sql                  # Profile and permission validation
        ├── 02-test-templates.sql              # Template catalog tests
        ├── 03-test-gift-instances.sql         # Unboxing link and token hash tests
        ├── ...                                # Orders, payments, vouchers, and notifications tests
        └── 16-performance-tests.sql           # Query index and latency benchmark validations
```

---

## Database Architecture & Migrations

The database layer is fully modeled and implemented in PostgreSQL 15 via Supabase migrations. It adheres to strict relational integrity, UUID primary keys, and comprehensive RLS policies.

### Core Relational Entities
* `profiles`: Extends Supabase auth.users with user preferences, locale, and role-based permissions (`customer`, `admin`, `super_admin`).
* `gift_templates` & `categories`: Catalog of interactive digital cards, themes, animations, and metadata.
* `gift_instances`: The core instantiated digital gift containing customization data, sender details, reveal timestamps, and the **cryptographic SHA-256 token hash**.
* `orders` & `order_items`: Multi-currency order records capturing currency (`SAR` or `BDT`), exchange rates, localized tax/VAT, and discount structures.
* `payments`: Idempotent payment logs capturing external gateway references, payment methods, transaction statuses, and raw payload audits.
* `notifications`: Transactional queue tracking scheduled delivery dispatch via Email and WhatsApp.

### Executing Migrations & Tests Locally
Using the [Supabase CLI](https://supabase.com/docs/guides/cli):

```bash
# 1. Start local Supabase container environment
supabase start

# 2. Apply all migration scripts
supabase db reset

# 3. Execute database test suite
supabase test db
```

---

## Security & Access Control

OBocas implements a defense-in-depth security model to protect financial transactions and private digital moments:

1. **Row Level Security (RLS):**
   * RLS is enabled on **100% of tables**.
   * Senders can only access their own orders, profiles, and drafted gift instances.
   * Admins are restricted via verified Supabase JWT claims (`role = 'admin'`).
2. **High-Entropy Bearer Link Security:**
   * Gift reveal URLs utilize cryptographically random, 256-bit entropy tokens (`/gift/claim?token=...`).
   * **Zero Plaintext Storage:** The database stores only the one-way `SHA-256` hash of the bearer token (`token_hash`).
   * Optional PIN-code protection can be added by senders for sensitive reveals.
   * *Bearer-Link Trade-off:* Possession of the link grants access to the digital reveal (designed for frictionless recipient unboxing without account friction).
3. **Rate Limiting & Abuse Prevention:**
   * Strict rate limiting at Edge Functions and database lookup level against brute-force token guessing.
4. **Secret Management:**
   * All API keys, service role credentials, and webhook secrets are strictly isolated to environment variables (`.env*`) and excluded via `.gitignore`.

---

## Getting Started & Local Development

### Prerequisites
* [Node.js](https://nodejs.org/) (v18.x or v20.x LTS)
* [Git](https://git-scm.com/)
* [Supabase CLI](https://supabase.com/docs/guides/cli)
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for local Supabase instance)

### Setup Instructions

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/MDMAZUMDER/obocas.git
   cd obocas
   ```

2. **Database Initialization (Local Supabase):**
   ```bash
   supabase init
   supabase start
   supabase db reset
   ```

3. **Environment Setup (When entering Stage 9 Application Implementation):**
   Create a `.env.local` file in the root directory (never commit this file):
   ```ini
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-local-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-local-service-role-key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

---

## Documentation Index

The complete system engineering and architecture specification is documented across Stages 0 through 8:

| Stage | Document Directory | Description |
| :--- | :--- | :--- |
| **Stage 0** | [`docs/00-project-overview/`](docs/00-project-overview/) | Project Vision, Business Case, and Master Decision Records (`DEC-001`–`DEC-007`) |
| **Stage 1** | [`docs/01-requirements/`](docs/01-requirements/) | Product Requirements Document (PRD), Functional & Non-Functional Specifications |
| **Stage 2** | [`docs/02-user-journeys/`](docs/02-user-journeys/) | Customer, Recipient, and Administrator User Journey Maps |
| **Stage 3** | [`docs/03-data-flow-diagrams/`](docs/03-data-flow-diagrams/) | System Context (Level 0), Subsystem (Level 1), and Process (Level 2) DFDs |
| **Stage 4** | [`docs/04-database-schema-design/`](docs/04-database-schema-design/) | Relational Data Models, Constraints, Audit Trails, and Indexing Strategy |
| **Stage 5** | [`docs/05-entity-relationship-diagrams/`](docs/05-entity-relationship-diagrams/) | Visual ERDs, Cardinality Rules, and Comprehensive Data Dictionaries |
| **Stage 6** | [`docs/06-sql-ddl/`](docs/06-sql-ddl/) | Executable SQL DDL Scripts, Security Hardening, and Migration Rollbacks |
| **Stage 7** | [`docs/07-testing/`](docs/07-testing/) | Test Data Fixtures, Integration Test Plans, and Query Performance Benchmarks |
| **Stage 8** | [`docs/08-implementation-architecture/`](docs/08-implementation-architecture/) | Frontend, Backend, Supabase, Security, Cost, and Hosting Architecture |

---

## Project Status & Roadmap

* **Stage 0–8 (Architecture, Schemas, & Security):** ✅ **Completed & Approved**
  * System architecture, DFDs, ERDs, relational schemas, SQL DDL migrations, and security models are fully documented, audited, and tested.
* **Stage 9 (Application Code Implementation):** ⏳ **Upcoming / Pending Owner Approval**
  * Frontend Next.js implementation, Supabase Edge Functions integration, interactive unboxing components, and payment gateway onboarding.

---

## License & Ownership

© 2026 **OBocas** (`obocas.com`). All rights reserved.  
Proprietary architectural and system design documentation.
