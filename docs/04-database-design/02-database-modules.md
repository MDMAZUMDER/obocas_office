# OBocas.com – Database Modules Overview

---

## 1. Modular Structure

The database is divided into 11 logical modules to ensure scalability and maintainability.

| Module | Purpose |
|--------|---------|
| **User & Auth** | Profiles, preferences, roles, permissions (linked to Supabase Auth). |
| **Market & Localization** | Countries, languages, currencies, translations. |
| **Gift Category** | Hierarchical categorization of digital gifts. |
| **Gift Template** | Core gift types, assets, versions, and configurations. |
| **Gift Creation** | Drafts and instances of customized gifts. |
| **Recipient & Access** | Secure slugs, access logs, and recipient interactions. |
| **Order & E-commerce** | Digital-only orders, line items, coupons, invoices. |
| **Payment** | Transactions, webhook events, and refund tracking. |
| **Digital Delivery** | Queues for Email/WhatsApp, schedule management. |
| **Media Management** | Metadata for storage assets, permissions. |
| **Admin & System** | Audit logs, feature flags, support tickets. |

---

## 2. Key Relationships

```mermaid
erDiagram
    Users ||--o{ Profiles : "1:1"
    Profiles ||--o{ Orders : "has"
    Profiles ||--o{ Gifts : "creates"
    Orders ||--|{ Order_Items : "contains"
    Order_Items ||--|| Gifts : "links to"
    Gifts ||--|| Gift_Templates : "instantiates"
    Gifts ||--o{ Gift_Access_Tokens : "secured by"
    Gifts ||--o{ Gift_Deliveries : "delivered via"
    Orders ||--o{ Payment_Transactions : "paid by"
    Market_Settings ||--o{ Orders : "sets market"
```

---

*Document: 02-database-modules.md*  
*Version: 1.0*  
*Stage: 4 – Database Schema Design*