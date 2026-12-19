# OBocas.com – Data Flow Diagram Overview

---

## 1. System Architecture Summary

OBocas.com is a premium digital gift creation and e-commerce platform serving two primary markets:
- **Saudi Arabia (KSA)** – Default language: Arabic (العربية, RTL), Currency: SAR, VAT: 15%
- **Bangladesh (BD)** – Default language: Bengali (বাংলা, LTR), Currency: BDT, VAT: 5%

### Technology Stack
- **Frontend**: Next.js 15+ (App Router) + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Edge Functions, RLS)
- **Payments**: Razorpay / Moyasar (configurable per market)
- **Email**: Supabase Email / SendGrid
- **Hosting**: Vercel

### Core Domain Concepts
- **Digital Gift Template**: Reusable pre-designed layout (declarative JSON schema)
- **Gift Instance**: Specific customization of a template with personalized data
- **Gift Slug**: Unique access token (e.g., `obocas.com/g/gift_abc12xyz`)
- **Physical Product**: Tangible gift items with inventory management

---

## 2. External Entities

| Entity | Type | Data Sent to OBocas | Data Received from OBocas |
|--------|------|---------------------|---------------------------|
| Guest Customer | Human | Browsing requests, gift personalization data, checkout info, payment details | Template previews, personalized gift previews, order confirmation, gift links, QR codes |
| Registered Customer | Human | All guest data + account credentials, profile updates, saved addresses/payment methods | All guest data + order history, saved drafts, dashboard access, gift management |
| Administrator | Human | Admin commands (product/template/order management), content updates | Dashboard analytics, order lists, management interfaces |
| Super Administrator | Human | All admin commands + system configuration, user management | Full platform access, system logs, compliance exports |
| Payment Gateway | System | Payment requests, refund requests, webhook callbacks | Payment tokens, transaction status, confirmations, refund status |
| Email Service | System | Email templates, recipient data, send requests | Delivery status, bounce reports, engagement metrics |
| WhatsApp Platform | System | Share requests with pre-filled messages | Share confirmation, delivery receipts |
| Shipping Provider | System | Shipping requests, tracking queries | Shipping labels, tracking updates, delivery confirmations |
| Supabase Auth | System | Auth requests (signup, login, password reset, session verify) | JWT tokens, user metadata, session data, auth events |

---

## 3. Major Processes (Level 1)

| Process ID | Process Name | Description |
|------------|--------------|-------------|
| P1 | Customer Authentication & Account Management | Registration, login, logout, password recovery, session verification, role/permission checks |
| P2 | Product & Gift Template Browsing | Catalog display, category filtering, search, template preview |
| P3 | Gift Personalization & Preview | Customer input (recipient/sender info, messages, photos), validation, live preview generation |
| P4 | Digital Gift Creation & Management | Gift instance creation, slug generation, content publishing, gift lifecycle management |
| P5 | Shopping Cart & Checkout | Cart management, customer info collection, order creation, payment initiation |
| P6 | Payment Processing | Payment gateway integration, webhook handling, transaction verification, refund processing |
| P7 | Digital Gift Delivery & Sharing | Gift verification, URL/QR generation, scheduled delivery, email/WhatsApp sharing |
| P8 | Physical Order & Inventory Management | Stock checks, inventory reservation, order processing, fulfillment coordination |
| P9 | Shipping & Delivery Management | Shipping label generation, carrier integration, tracking, delivery confirmation |
| P10 | Customer Notifications | Email/SMS/WhatsApp notifications for orders, payments, deliveries, refunds |
| P11 | Admin & Content Management | Product/template CRUD, order management, inventory, content editing, user support |
| P12 | Reporting & Analytics | Sales reports, revenue analytics, user behavior, conversion funnels |

---

## 4. Logical Data Stores

| Data Store | Description | Sensitive Data | Access Restrictions |
|------------|-------------|----------------|---------------------|
| Customer Data | Profiles, preferences (language, currency), addresses, payment methods | PII, payment tokens | Customer: own only; Admin: limited; Super Admin: full |
| User Permissions | Roles, permissions, RBAC mappings | Role assignments | Admin/Super Admin only |
| Product Data | Physical products, pricing, images, inventory | Business data | Public read; Admin write |
| Gift Template Data | Template definitions, schemas, assets, categories | Business IP | Public read (active); Admin write |
| Gift Personalization Data | Temporary customization sessions, draft data | PII (recipient names, messages) | Session owner; Customer (saved drafts) |
| Digital Gift Data | Published gift instances, slugs, access logs | PII (recipient/sender) | Public via slug; Owner full access |
| Order Data | Orders (digital/physical), status, amounts, items | PII, financial | Customer: own; Admin: order-level; Super Admin: full |
| Payment Records | Transactions, gateway responses, refunds, webhooks | Financial, PII | Customer: own; Admin: status; Super Admin: full |
| Inventory Data | Stock levels, reservations, adjustments | Business data | Admin write; System read |
| Shipping Records | Labels, tracking, delivery confirmations | PII (addresses) | Customer: own; Admin: management |
| Notification Records | Email/SMS/WhatsApp logs, templates, delivery status | PII (contact info) | System write; Admin read |
| Market Settings | Country config, currencies, languages, tax rates, payment/shipping providers | Business config | Super Admin write; System read |
| Audit Logs | Security events, admin actions, data access | Security data | Super Admin only |

---

## 5. Security Trust Boundaries

1. **Customer Browser ↔ Application** – HTTPS, CSP, input sanitization, rate limiting
2. **Frontend ↔ Backend (Edge Functions)** – JWT verification, RLS enforcement, CORS
3. **Backend ↔ Supabase** – Service role keys (server-only), RLS policies, row-level security
4. **Supabase Auth** – Industry-standard OAuth2/OIDC, JWT, MFA support
5. **Supabase Storage** – Signed URLs, RLS on storage objects, private/public buckets
6. **Payment Provider** – Server-side verification, webhook signature validation, PCI compliance
7. **Admin Access** – Role-based access, IP restriction (configurable), audit logging
8. **Private Digital Gift Access** – Slug-based access control, optional PIN, no enumeration
9. **Customer-Uploaded Files** – Virus scanning, type validation, size limits, private storage
10. **External Notification Services** – API keys server-side, webhook verification, rate limiting

---

## 6. Key Data Flow Principles

### Payment Confirmation Independence
- **Frontend NEVER determines payment success**
- Payment confirmed ONLY via verified webhook from payment gateway
- Order status updated ONLY after webhook verification
- Duplicate webhook handling with idempotency keys

### Digital Gift Delivery Separation
- Payment confirmation ≠ Gift delivery
- Gift created/delivered ONLY after payment webhook verified
- Unique slug generated per gift instance
- Scheduled delivery handled by separate process

### Market & Language Independence
- Language selection (AR/EN/BN) independent of market
- Currency selection (SAR/BDT) independent of language
- Market defaults: KSA→Arabic+SAR, BD→Bengali+BDT
- User can override both independently

### Data Privacy
- Guest session data: ephemeral, auto-cleanup
- Customer PII: encrypted at rest, RLS-enforced
- Admin cannot see customer phone/address/billing details
- Super Admin access logged and audited

---

## 7. Documentation Structure

```
docs/02-data-flow/
├── DFD-OVERVIEW.md                    # This file
├── DFD-LEVEL-0.md                     # Context Diagram
├── DFD-LEVEL-1.md                     # System Overview (Processes P1-P12)
├── DFD-LEVEL-2-AUTHENTICATION.md      # Auth module detailed flows
├── DFD-LEVEL-2-GIFT-PERSONALIZATION.md # Gift personalization flows
├── DFD-LEVEL-2-DIGITAL-PURCHASE.md    # Digital gift purchase flows
├── DFD-LEVEL-2-DIGITAL-DELIVERY.md    # Digital gift delivery flows
├── DFD-LEVEL-2-PHYSICAL-PURCHASE.md   # Physical product purchase flows
├── DFD-LEVEL-2-ADMIN.md               # Admin management flows
├── DFD-MARKET-LOCALIZATION.md         # Market/language/currency flows
├── DATA-FLOW-REGISTER.md              # Complete data flow inventory
├── SECURITY-BOUNDARIES.md             # Security trust boundary analysis
├── ERROR-HANDLING-FLOWS.md            # Failure scenarios and recovery
└── DFD-VALIDATION-REPORT.md           # Validation checklist results
```

---

## 8. Diagram Conventions

### Mermaid Diagram Standards
- **External Entities**: Rectangles with rounded corners `([Entity])`
- **Processes**: Rounded rectangles `((Process Name))`
- **Data Stores**: Horizontal cylinders `[(Data Store)]`
- **Data Flows**: Labeled arrows `-->|Label|`
- **Process IDs**: Consistent across all levels (P1, P1.1, P1.2, etc.)
- **Data Store Names**: Consistent naming across diagrams

### Color Coding (for reference)
- 🟦 Blue: Customer-facing processes
- 🟩 Green: Payment/order processes
- 🟨 Yellow: Admin processes
- 🟪 Purple: System/notification processes
- 🟥 Red: Security/authentication processes

---

## 9. Validation Criteria

Before Stage 2 completion, all diagrams must:
1. ✅ Render correctly in Mermaid
2. ✅ Cover all PRD modules
3. ✅ Distinguish digital vs physical workflows
4. ✅ Represent all external interactions
5. ✅ Show payment verification independence
6. ✅ Separate gift delivery from payment
7. ✅ Support both KSA and BD markets
8. ✅ Support all 3 languages (AR/EN/BN)
9. ✅ Show language/currency independence
10. ✅ Identify security boundaries
11. ✅ Document failure scenarios
12. ✅ Maintain consistent data store references
13. ✅ No database schema or application code

---

## 10. Next Steps

After Stage 2 approval:
- Stage 3: Database Schema Design (Supabase PostgreSQL)
- Stage 4: API Contract Definition (Edge Functions)
- Stage 5: Frontend Architecture & Component Design
- Stage 6: Implementation Planning

---

*Document Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Based on: Approved Stage 1 PRD (trilingual, dual-market)*