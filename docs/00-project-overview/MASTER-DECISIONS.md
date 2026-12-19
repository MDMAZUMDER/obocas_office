# OBocas.com – Master Architectural & Business Decisions

## 1. Architectural Decisions Log

### DEC-001: Backend Platform Selection – Supabase
- **Status**: Approved
- **Decision**: Use Supabase as the primary backend-as-a-service (BaaS) and database solution.
- **Components Utilized**:
  - Supabase PostgreSQL Database (Relational storage for users, templates, orders, customizations).
  - Supabase Auth (Email/Password, Phone OTP/SMS for Saudi users, OAuth social logins).
  - Supabase Storage (S3-compatible storage for template static assets, user uploaded photos, voice notes).
  - Supabase Row Level Security (RLS) (Enforcing data isolation for user orders and admin access).
  - Supabase Edge Functions (For payment webhook handling, QR code generation, WhatsApp notification triggers).
- **Rationale**: Provides production-ready PostgreSQL, real-time subscriptions, secure file storage, and RLS with minimal ops overhead and low costs.

---

### DEC-002: Modular Development Strategy & Separation of Concerns
- **Status**: Approved
- **Decision**: Keep frontend UI, backend business logic, and database schemas strictly modular and separated.
- **Rules**:
  1. No business logic in database triggers where API code can manage it cleanly.
  2. All database queries must go through structured service modules.
  3. UI components must be reusable and decoupled from database calls.
  4. Digital Gift Templates must be implemented as standalone, declarative JSON schema-driven view components.

---

### DEC-003: Localization & Internationalization (RTL First)
- **Status**: Approved
- **Decision**: Build native three-language support for Arabic (RTL), English (LTR), and Bengali (LTR).
- **Implementation Strategy**:
  - Default locale: `ar-SA` (Arabic - Saudi Arabia), `bn-BD` (Bengali - Bangladesh).
  - Fallback locale: `en-US` (English).
  - Automatic RTL layout flipping for Arabic using Tailwind CSS RTL logical properties or i18next direction handling.
  - All database content (product names, template titles, instructions) must support multilingual fields (`title_ar`, `title_en`, `title_bn`, `description_ar`, `description_en`, `description_bn`).

---

### DEC-004: Currency & Financial Formatting
- **Status**: Approved
- **Decision**: Saudi Riyal (SAR / ر.س) and Bangladeshi Taka (BDT / ৳) are the primary currencies.
- **Rules**:
  - All monetary values stored in database as integer or standard decimal `NUMERIC(10,2)`.
  - Display format: `XX.XX SAR` / `XX.XX BDT` in English; `XX.XX ر.س` / `XX.XX ৳` in Arabic/Bengali.
  - Tax calculation: Standard 15% Saudi VAT (KSA) and 5% standard VAT reference for Bangladesh (BDT).

---

### DEC-005: Security & Private Digital Gift Access Model
- **Status**: Approved
- **Decision**: Digital gift links use cryptographically secure random UUIDs / high-entropy tokens (`slug`/`token`) rather than predictable sequential IDs.
- **Access Policies**:
  - Gift Recipient Link: Accessible via direct link `obocas.com/g/{unique_token}` without requiring recipient user registration.
  - Optional Passcode Protection: Purchaser can set a 4-digit PIN for sensitive gifts.
  - Purchased gift data is read-only for public recipients once generated, protected by RLS rules.

---

### DEC-006: AI Budget Strategy
- **Status**: Approved
- **Decision**: Prefer free and open-source AI tools/APIs.
- **Guidelines**:
  - For user message suggestions (e.g. "Generate a romantic birthday message in Arabic"), use free tier models (such as HuggingFace, Gemini Free API, or client-side prompt libraries).
  - Image compression and optimization handled locally or via client-side Canvas API before uploading to Supabase Storage to minimize storage & bandwidth costs.

---

### DEC-007: Saudi Market & Local Integrations Policy
- **Status**: Approved
- **Decision**: Architectural readiness for Saudi payment gateways and logistics providers.
- **Target Integrations**:
  - **Payment Gateways**: Moyasar, Tap Payments, or HyperPay (supporting Mada, Apple Pay, STC Pay, Credit Cards).
  - **Shipping / Logistics**: SMSA Express, Aramex, or Saudi Post (SPL) for physical products.
  - **Communication**: WhatsApp Business API / UltraMsg / Twilio for instant gift link delivery to buyer/recipient.
