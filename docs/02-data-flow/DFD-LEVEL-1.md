# OBocas.com – DFD Level 1: System Overview

---

## 1. Level 1 Diagram – Major Processes

```mermaid
flowchart TB
    %% External Entities
    Guest([Guest Customer])
    RegCust([Registered Customer])
    Admin([Administrator])
    SuperAdmin([Super Administrator])
    PaymentGW([Payment Gateway\nMoyasar/Razorpay])
    EmailSvc([Email Service])
    WhatsApp([WhatsApp Platform])
    Shipping([Shipping Provider])
    SupabaseAuth([Supabase Auth])

    %% Processes (P1-P12)
    P1[P1: Authentication\n& Authorization]
    P2[P2: Template\nCatalog & Discovery]
    P3[P3: Gift\nPersonalization Engine]
    P4[P4: Digital Gift\nPurchase & Checkout]
    P5[P5: Digital Gift\nDelivery & Sharing]
    P6[P6: Physical Product\nPurchase & Checkout]
    P7[P7: Physical Order\nFulfillment & Shipping]
    P8[P8: Customer\nAccount & Dashboard]
    P9[P9: Admin\nManagement Console]
    P10[P10: Super Admin\nPlatform Control]
    P11[P11: Notification\nOrchestration]
    P12[P12: Market &\nLocalization Engine]

    %% Data Stores (Logical)
    DS1[(DS1: Users\n& Profiles)]
    DS2[(DS2: Templates\n& Products)]
    DS3[(DS3: Gift\nInstances)]
    DS4[(DS4: Orders\n& Transactions)]
    DS5[(DS5: Inventory\n& Shipping)]
    DS6[(DS6: Notifications\n& Templates)]
    DS7[(DS7: Audit &\nSystem Logs)]
    DS8[(DS8: Market\nConfiguration)]

    %% External Entity -> Process Flows
    Guest -->|Browse, Search, Filter| P2
    Guest -->|Personalization Data| P3
    Guest -->|Checkout, Payment| P4
    Guest -->|Checkout, Payment| P6
    Guest -->|View Public Gift| P5
    Guest -->|Register, Login| P1

    RegCust -->|Login, Session| P1
    RegCust -->|Profile, Addresses| P8
    RegCust -->|Saved Drafts| P3
    RegCust -->|Order History| P8
    RegCust -->|Browse, Purchase| P2
    RegCust -->|Personalize, Buy| P3
    RegCust -->|Digital Purchase| P4
    RegCust -->|Physical Purchase| P6
    RegCust -->|View Gifts| P5

    Admin -->|Login, MFA| P1
    Admin -->|Manage Templates| P9
    Admin -->|Manage Products| P9
    Admin -->|Manage Orders| P9
    Admin -->|Manage Content| P9
    Admin -->|View Analytics| P9

    SuperAdmin -->|System Config| P10
    SuperAdmin -->|User Management| P10
    SuperAdmin -->|RLS Policies| P10
    SuperAdmin -->|Compliance| P10

    %% Process -> External Entity Flows
    P4 -->|Payment Request| PaymentGW
    P6 -->|Payment Request| PaymentGW
    PaymentGW -.->|Webhook: Status| P4
    PaymentGW -.->|Webhook: Status| P6

    P5 -->|Send Email| EmailSvc
    P11 -->|Email Requests| EmailSvc
    EmailSvc -.->|Delivery Status| P11

    P5 -->|Share via WhatsApp| WhatsApp
    P11 -->|WhatsApp Requests| WhatsApp

    P7 -->|Shipping Request| Shipping
    Shipping -.->|Tracking Updates| P7

    P1 <-->|Auth Requests/Events| SupabaseAuth

    %% Process -> Data Store Flows
    P1 -->|Read/Write| DS1
    P2 -->|Read| DS2
    P3 -->|Read Templates\nWrite Instances| DS2
    P3 -->|Write/Read| DS3
    P4 -->|Read Templates\nWrite Orders| DS2
    P4 -->|Write| DS4
    P5 -->|Read Instances| DS3
    P5 -->|Write Delivery Log| DS4
    P6 -->|Read Products\nWrite Orders| DS2
    P6 -->|Write| DS4
    P6 -->|Read/Write Inventory| DS5
    P7 -->|Read/Write| DS5
    P7 -->|Write| DS4
    P8 -->|Read/Write| DS1
    P8 -->|Read Orders| DS4
    P8 -->|Read Instances| DS3
    P9 -->|Read/Write| DS2
    P9 -->|Read/Write| DS4
    P9 -->|Read/Write| DS1
    P10 -->|Read/Write| DS1
    P10 -->|Read/Write| DS7
    P10 -->|Read/Write| DS8
    P11 -->|Read/Write| DS6
    P11 -->|Read| DS4
    P11 -->|Read| DS3
    P12 -->|Read/Write| DS8
    P12 -.->|Config Reads| P1
    P12 -.->|Config Reads| P2
    P12 -.->|Config Reads| P3
    P12 -.->|Config Reads| P4
    P12 -.->|Config Reads| P5
    P12 -.->|Config Reads| P6
    P12 -.->|Config Reads| P7
    P12 -.->|Config Reads| P8
    P12 -.->|Config Reads| P9
    P12 -.->|Config Reads| P10
    P12 -.->|Config Reads| P11

    %% Styling
    classDef ext fill:#f9f,stroke:#333,stroke-width:2px;
    classDef proc fill:#bbf,stroke:#333,stroke-width:2px;
    classDef store fill:#bfb,stroke:#333,stroke-width:2px;
    class Guest,RegCust,Admin,SuperAdmin,PaymentGW,EmailSvc,WhatsApp,Shipping,SupabaseAuth ext;
    class P1,P2,P3,P4,P5,P6,P7,P8,P9,P10,P11,P12 proc;
    class DS1,DS2,DS3,DS4,DS5,DS6,DS7,DS8 store;
```

---

## 2. Process Descriptions (P1–P12)

| Process | Name | Primary Responsibility | Key Inputs | Key Outputs |
|---------|------|------------------------|------------|-------------|
| **P1** | Authentication & Authorization | User identity, sessions, roles, permissions, RLS enforcement | Credentials, OAuth tokens, MFA codes, session requests | JWT tokens, user context, permission decisions, auth events |
| **P2** | Template Catalog & Discovery | Template/product browsing, search, filtering, categorization, public previews | Search queries, filters, category, pagination, locale, currency | Template listings, previews, search results, categories, metadata |
| **P3** | Gift Personalization Engine | Real-time customization, draft management, preview rendering, validation | Template schema, recipient/sender data, media uploads, options | Gift instances, live previews, validation results, draft saves |
| **P4** | Digital Gift Purchase & Checkout | Cart, pricing (VAT), payment initiation, order creation, gift linking | Cart items, personalization refs, customer info, payment method | Orders, payment requests, gift slugs, confirmation data |
| **P5** | Digital Gift Delivery & Sharing | Gift publishing, unique link generation, QR codes, email/WhatsApp delivery | Gift instance, delivery channels, recipient contacts | Published gifts, access links, QR codes, share payloads, delivery logs |
| **P6** | Physical Product Purchase & Checkout | Cart, pricing (VAT), inventory check, payment, shipping calculation, order creation | Cart items, shipping address, customer info, payment method | Orders, payment requests, shipping quotes, inventory reservations |
| **P7** | Physical Order Fulfillment & Shipping | Order processing, label generation, carrier integration, tracking, returns | Order details, inventory allocation, carrier selection | Shipping labels, tracking updates, delivery confirmations, return requests |
| **P8** | Customer Account & Dashboard | Profile management, order history, saved gifts, drafts, wishlist, settings | Profile updates, address book, payment methods, preferences | Dashboard data, order lists, gift library, saved drafts, settings |
| **P9** | Admin Management Console | Template/product CRUD, order management, content CMS, analytics, user moderation | Admin commands, filters, bulk actions, content edits | Management interfaces, reports, moderation actions, exports |
| **P10** | Super Admin Platform Control | System config, user/role management, RLS policies, API keys, compliance, audits | Config changes, user actions, policy updates, audit requests | System state, audit logs, compliance reports, security events |
| **P11** | Notification Orchestration | Multi-channel delivery (email, WhatsApp, in-app), templates, scheduling, retries | Events, recipients, templates, channel preferences, priority | Sent notifications, delivery status, retry queues, analytics |
| **P12** | Market & Localization Engine | Currency, VAT, language, RTL/LTR, regional settings, feature flags | Market context (KSA/BD), locale, currency, user preferences | Localized content, formatted prices, VAT calc, RTL flags, translations |

---

## 3. Logical Data Stores (DS1–DS8)

| Store | Name | Description | Primary Processes |
|-------|------|-------------|-------------------|
| **DS1** | Users & Profiles | Auth users, profiles, addresses, payment methods, roles, preferences, sessions | P1, P8, P9, P10 |
| **DS2** | Templates & Products | Gift templates (JSON schema), physical products, categories, pricing, media, SEO | P2, P3, P4, P6, P9 |
| **DS3** | Gift Instances | Personalized gifts (template ref + data), slugs, PINs, access logs, delivery status | P3, P4, P5, P8 |
| **DS4** | Orders & Transactions | Digital/physical orders, line items, payments, refunds, status history, invoices | P4, P5, P6, P7, P8, P9, P11 |
| **DS5** | Inventory & Shipping | Stock levels, reservations, warehouses, carriers, labels, tracking, returns | P6, P7 |
| **DS6** | Notifications & Templates | Notification templates (multi-lang), channel configs, send logs, preferences | P11 |
| **DS7** | Audit & System Logs | Admin actions, security events, compliance records, system health, errors | P10, P11 |
| **DS8** | Market Configuration | Markets (KSA/BD), currencies, VAT rates, languages, RTL flags, feature toggles | P12 (writes), All (reads) |

---

## 4. Cross-Process Data Flow Matrix

```mermaid
flowchart LR
    subgraph Customer_Facing
    P2 --> P3
    P3 --> P4
    P3 --> P6
    P4 --> P5
    P6 --> P7
    end

    subgraph Account_Management
    P1 --> P8
    P8 --> P3
    P8 --> P4
    P8 --> P6
    end

    subgraph Administration
    P9 --> P2
    P9 --> P4
    P9 --> P6
    P9 --> P7
    P10 --> P1
    P10 --> P9
    P10 --> P12
    end

    subgraph Shared_Services
    P11 -.-> P4
    P11 -.-> P5
    P11 -.-> P6
    P11 -.-> P7
    P11 -.-> P8
    P12 -.-> P1
    P12 -.-> P2
    P12 -.-> P3
    P12 -.-> P4
    P12 -.-> P5
    P12 -.-> P6
    P12 -.-> P7
    P12 -.-> P8
    P12 -.-> P9
    P12 -.-> P10
    P12 -.-> P11
    end

    classDef flow fill:#eef,stroke:#333;
    class P2,P3,P4,P5,P6,P7,P1,P8,P9,P10,P11,P12 flow;
```

**Key Cross-Flows:**
- **P2→P3**: Template selected → Personalization engine loads schema
- **P3→P4/P6**: Personalized gift → Digital or physical checkout
- **P4→P5**: Digital purchase confirmed → Gift published & delivered
- **P6→P7**: Physical purchase confirmed → Fulfillment & shipping
- **P12→All**: Market config drives currency, VAT, language, RTL in every process
- **P11→P4-P8**: Event-driven notifications (order confirmed, shipped, delivered, refunded)

---

## 5. Trust Boundaries at Level 1

```mermaid
flowchart TB
    subgraph Public_Internet[Public Internet]
        Guest
        RegCust
    end

    subgraph Authenticated_Users[Authenticated Customer Zone]
        P1
        P2
        P3
        P4
        P5
        P6
        P7
        P8
        P11
        P12
        DS1
        DS2
        DS3
        DS4
        DS5
        DS6
        DS8
    end

    subgraph Admin_Zone[Administration Zone]
        Admin
        P9
    end

    subgraph Super_Admin_Zone[Super Admin Zone]
        SuperAdmin
        P10
        DS7
    end

    subgraph External_Services[External Service Zone]
        PaymentGW
        EmailSvc
        WhatsApp
        Shipping
        SupabaseAuth
    end

    classDef pub fill:#ffe,stroke:#990,stroke-width:2px;
    classDef auth fill:#eef,stroke:#36f,stroke-width:2px;
    classDef adm fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef sadm fill:#fee,stroke:#f33,stroke-width:2px;
    classDef ext fill:#efe,stroke:#393,stroke-width:2px;
    class Guest,RegCust pub;
    class P1,P2,P3,P4,P5,P6,P7,P8,P11,P12,DS1,DS2,DS3,DS4,DS5,DS6,DS8 auth;
    class Admin,P9 adm;
    class SuperAdmin,P10,DS7 sadm;
    class PaymentGW,EmailSvc,WhatsApp,Shipping,SupabaseAuth ext;
```

**Boundary Rules:**
1. **Public Internet → Authenticated Zone**: Only via P1 (authentication)
2. **Authenticated → Admin Zone**: Role check (admin_required), separate session
3. **Admin → Super Admin Zone**: Role check (super_admin), separate MFA session
4. **All Zones → External Services**: Server-side only via Edge Functions (no direct client calls)
5. **DS7 (Audit Logs)**: Write-only from all zones, read-only by Super Admin Zone

---

## 6. Mermaid Validation

```mermaid
flowchart LR
    valid[Valid Syntax]
    valid -->|Confirmed| ok[✅ Renders]
    classDef ok fill:#bfb,stroke:#333;
    class ok ok;
```

---

*Document: DFD-LEVEL-1.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*