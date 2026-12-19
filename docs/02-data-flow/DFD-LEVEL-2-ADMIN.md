# OBocas.com – DFD Level 2: Admin Management Console (P9)

---

## 1. Level 2 Diagram – Admin Management Console Sub-processes

```mermaid
flowchart TB
    %% External Entities
    Admin([Administrator])
    SuperAdmin([Super Administrator])
    Auth[P1: Auth Context]

    %% Sub-processes P9: Admin Management
    P9_1[P9.1: Dashboard &\nAnalytics]
    P9_2[P9.2: User\nManagement]
    P9_3[P9.3: Product &\nTemplate Mgmt]
    P9_4[P9.4: Order &\nFulfillment Mgmt]
    P9_5[P9.5: Gift Instance\nMgmt]
    P9_6[P9.6: Market &\nLocalization Mgmt]
    P9_7[P9.7: System\nConfiguration]
    P9_8[P9.8: Audit Logs &\nCompliance]

    %% Data Stores
    DS1[(DS1: Users\n& Profiles)]
    DS2[(DS2: Products\n& Templates)]
    DS3[(DS3: Gift\nInstances)]
    DS4[(DS4: Orders\n& Transactions)]
    DS5[(DS5: Inventory\n& Shipping)]
    DS6[(DS6: Notifications\n& Templates)]
    DS7[(DS7: Audit\n& System Logs)]
    DS8[(DS8: Market\nConfig)]

    %% External → Process
    Admin -->|Actions, Queries| P9_1
    Admin -->|Actions, Queries| P9_2
    Admin -->|Actions, Queries| P9_3
    Admin -->|Actions, Queries| P9_4
    Admin -->|Actions, Queries| P9_5
    Admin -->|Actions, Queries| P9_6
    Admin -->|Actions, Queries| P9_7
    Admin -->|Actions, Queries| P9_8
    SuperAdmin -->|Actions, Queries| P9_1
    SuperAdmin -->|Actions, Queries| P9_2
    SuperAdmin -->|Actions, Queries| P9_3
    SuperAdmin -->|Actions, Queries| P9_4
    SuperAdmin -->|Actions, Queries| P9_5
    SuperAdmin -->|Actions, Queries| P9_6
    SuperAdmin -->|Actions, Queries| P9_7
    SuperAdmin -->|Actions, Queries| P9_8

    %% Auth Context
    Auth -.->|Admin ID, Role, Permissions| P9_1
    Auth -.->|Admin ID, Role, Permissions| P9_2
    Auth -.->|Admin ID, Role, Permissions| P9_3
    Auth -.->|Admin ID, Role, Permissions| P9_4
    Auth -.->|Admin ID, Role, Permissions| P9_5
    Auth -.->|Admin ID, Role, Permissions| P9_6
    Auth -.->|Admin ID, Role, Permissions| P9_7
    Auth -.->|Admin ID, Role, Permissions| P9_8

    %% Process → Data Stores
    P9_1 -->|Read Aggregates| DS1
    P9_1 -->|Read Aggregates| DS2
    P9_1 -->|Read Aggregates| DS3
    P9_1 -->|Read Aggregates| DS4
    P9_1 -->|Read Aggregates| DS5
    P9_1 -->|Read Aggregates| DS7
    P9_2 -->|Read/Write Users| DS1
    P9_2 -->|Read/Write Audit| DS7
    P9_3 -->|Read/Write Products| DS2
    P9_3 -->|Read/Write Templates| DS2
    P9_3 -->|Read/Write Audit| DS7
    P9_4 -->|Read/Write Orders| DS4
    P9_4 -->|Read/Write Inventory| DS5
    P9_4 -->|Read/Write Audit| DS7
    P9_5 -->|Read/Write Gifts| DS3
    P9_5 -->|Read/Write Audit| DS7
    P9_6 -->|Read/Write Config| DS8
    P9_6 -->|Read/Write Audit| DS7
    P9_7 -->|Read/Write Config| DS8
    P9_7 -->|Read/Write Audit| DS7
    P9_8 -->|Read Logs| DS7
    P9_8 -->|Export Data| DS1
    P9_8 -->|Export Data| DS2
    P9_8 -->|Export Data| DS3
    P9_8 -->|Export Data| DS4
    P9_8 -->|Export Data| DS5
    P9_8 -->|Export Data| DS6
    P9_8 -->|Export Data| DS8

    %% Process → External (Notifications)
    P9_2 -.->|User Actions| P11[P11: Notifications]
    P9_3 -.->|Product Actions| P11
    P9_4 -.->|Order Actions| P11
    P9_5 -.->|Gift Actions| P11
    P9_6 -.->|Config Changes| P11
    P9_7 -.->|System Changes| P11

    %% Styling
    classDef ext fill:#f9f,stroke:#333,stroke-width:2px;
    classDef p9 fill:#bbf,stroke:#333,stroke-width:2px;
    classDef store fill:#bfb,stroke:#333,stroke-width:2px;
    classDef ctx fill:#eef,stroke:#36f,stroke-width:2px,stroke-dasharray: 5 5;
    classDef other fill:#eee,stroke:#999,stroke-width:1px,stroke-dasharray: 5 5;
    class Admin,SuperAdmin ext;
    class Auth ctx;
    class P9_1,P9_2,P9_3,P9_4,P9_5,P9_6,P9_7,P9_8 p9;
    class DS1,DS2,DS3,DS4,DS5,DS6,DS7,DS8 store;
    class P11 other;
```

---

## 2. Sub-process Details

| Sub-process | Description | Key Data Flows | Admin / Super Admin |
|-------------|-------------|----------------|---------------------|
| **P9.1** | Dashboard & Analytics | Read aggregates: users, orders, revenue, gifts, conversion → KPI cards, charts (time-series, funnel) → Export CSV/PDF | Admin: View assigned market data<br>Super Admin: Global, cross-market, drill-down |
| **P9.2** | User Management | List/filter users (role, status, market, date) → View profile, orders, gifts → Impersonate (Super Admin only) → Suspend/activate → Role change → Delete (Super Admin, GDPR) → Audit all changes | Admin: View/edit own market users<br>Super Admin: All users, impersonate, delete |
| **P9.3** | Product & Template Mgmt | CRUD products (physical/digital) → CRUD gift templates → Set prices per market (SAR/BDT) → Manage inventory, images, SEO → Version templates → Publish/unpublish → Audit all changes | Admin: Manage assigned market catalog<br>Super Admin: Global catalog, template approval |
| **P9.4** | Order & Fulfillment Mgmt | List/filter orders (status, market, date, customer) → View details, timeline → Manual status override (with reason) → Refund processing → Re-ship, cancel → Manage returns/exchanges → Bulk actions → Export | Admin: View/manage assigned market orders<br>Super Admin: All orders, financial overrides |
| **P9.5** | Gift Instance Mgmt | List/filter gifts (status, template, sender, recipient) → View gift details, personalization → Resend delivery → Revoke access → Extend expiry → Bulk operations → Export | Admin: View/manage assigned market gifts<br>Super Admin: All gifts, emergency revoke |
| **P9.6** | Market & Localization Mgmt | CRUD markets → CRUD languages → CRUD currencies → Manage VAT rates → Manage shipping zones/rates → Manage carrier config → Translation management (per locale) → Feature flags per market | Super Admin: Full control<br>Admin: View only |
| **P9.7** | System Configuration | Payment gateway config (keys, webhooks) → Email/WhatsApp templates → Notification rules → Rate limits, quotas → Feature flags → Maintenance mode → API keys management → Security settings (CORS, CSP) | Super Admin: Full control<br>Admin: View only |
| **P9.8** | Audit Logs & Compliance | Query audit trail (user, action, resource, time, IP) → Filter by severity, market, role → Export for compliance (GDPR, SOC2) → Data subject requests (export, delete) → Retention policies → Alerting on anomalies | Admin: View assigned market logs<br>Super Admin: All logs, compliance exports, retention |

---

## 3. Admin RBAC Matrix

```mermaid
flowchart LR
    subgraph Resources[Resources]
        R1[Users\nDS1]
        R2[Products/Templates\nDS2]
        R3[Gift Instances\nDS3]
        R4[Orders/Transactions\nDS4]
        R5[Inventory/Shipping\nDS5]
        R6[Notifications\nDS6]
        R7[Audit Logs\nDS7]
        R8[Market Config\nDS8]
        R9[System Config\nVault]
    end

    subgraph Roles[Roles]
        SA[Super Admin]
        A[Administrator]
    end

    SA -.->|CRUD + Impersonate\n+ Delete + Global| R1
    SA -.->|CRUD + Approve\n+ Global| R2
    SA -.->|CRUD + Revoke\n+ Emergency| R3
    SA -.->|CRUD + Override\n+ Refund + Global| R4
    SA -.->|CRUD + Carrier Config| R5
    SA -.->|CRUD + Templates| R6
    SA -.->|Read + Export\n+ Retention + Alerts| R7
    SA -.->|CRUD + Feature Flags| R8
    SA -.->|CRUD + Vault Access| R9

    A -.->|Read + Update\n(Own Market)| R1
    A -.->|CRUD\n(Own Market)| R2
    A -.->|Read + Resend\n+ Revoke (Own Market)| R3
    A -.->|Read + Override\n+ Refund (Own Market)| R4
    A -.->|Read + Update\n(Own Market)| R5
    A -.->|Read + Use Templates| R6
    A -.->|Read\n(Own Market)| R7
    A -.->|Read\n(Own Market)| R8
    A -.->|Read| R9

    classDef res fill:#eef,stroke:#36f,stroke-width:2px;
    classDef role fill:#ffe,stroke:#990,stroke-width:2px;
    class R1,R2,R3,R4,R5,R6,R7,R8,R9 res;
    class SA,A role;
```

---

## 4. Admin Action Audit Flow

```mermaid
sequenceDiagram
    participant Admin
    participant P9 as P9.x Sub-process
    participant RLS as RLS Policy Check
    participant DS as Data Store
    participant DS7 as DS7 Audit Logs
    participant P11 as P11 Notifications

    Admin->>P9: Action Request\n(resource, action, payload)
    P9->>RLS: Check Permission\n(admin_id, role, resource, action)
    alt Allowed
        RLS-->>P9: Permit
        P9->>DS: Execute Write
        DS-->>P9: Result
        P9->>DS7: Write Audit Entry\n{admin_id, action, resource,\n  resource_id, before, after,\n  ip, user_agent, timestamp,\n  market, reason}
        P9->>P11: Trigger Notification\n(if user-facing change)
        P9-->>Admin: Success + Audit Ref
    else Denied
        RLS-->>P9: Deny
        P9->>DS7: Write Denied Audit\n{admin_id, action, resource,\n  reason: insufficient_perms,\n  ip, timestamp}
        P9-->>Admin: 403 Forbidden
    end
```

---

## 5. Data Flow Specifications

### Input Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Admin Action | Admin/SuperAdmin | P9.x | action_type, resource_type, resource_id, payload, market_context | Per action |
| Query/Filter | Admin/SuperAdmin | P9.x | filters{}, pagination, sort, date_range, export_format | Per query |
| Auth Context | P1 | P9.x | admin_id, role, permissions, market_scope, locale | Per session |

### Output Flows

| Flow | Source | Destination | Data Elements | Frequency |
|------|--------|-------------|---------------|-----------|
| Dashboard Data | P9.1 | Admin | kpis{}, charts[{series[], points[]}], recent_activity[] | Per load/refresh |
| User List/Detail | P9.2 | Admin | users[{id, email, role, status, market, created_at, last_login}], total_count | Per query |
| Product/Template List | P9.3 | Admin | items[{id, type, name, prices{}, status, market, inventory, versions[]}], total_count | Per query |
| Order List/Detail | P9.4 | Admin | orders[{id, customer, items[], status, timeline[], total, market, fulfillment[]}], total_count | Per query |
| Gift Instance List | P9.5 | Admin | gifts[{id, template, sender, recipient, status, slug, personalization, delivered_at, expires_at}], total_count | Per query |
| Market Config | P9.6 | Admin | markets[{id, code, name, currency, vat_rate, languages[], shipping_zones[], carriers[], features{}}] | Per load |
| System Config | P9.7 | SuperAdmin | config{payment_gateways{}, email{}, whatsapp{}, notifications{}, rate_limits{}, features{}, security{}, maintenance_mode} | Per load |
| Audit Log Entries | P9.8 | Admin/SuperAdmin | logs[{id, admin_id, action, resource, resource_id, before, after, ip, ua, timestamp, market, severity}], total_count | Per query |
| Export Files | P9.x | Admin | CSV/PDF/JSON blob, download_url, expires_at | Per export |
| Notifications | P9.x → P11 | Users | notification_type, channel, content, target_user_id, related_resource | Per triggering action |

---

## 6. Admin Dashboard KPI Definitions

```mermaid
flowchart TB
    subgraph KPIs[Key Performance Indicators]
        KPI1[Total Users\nby Market, Role, Status]
        KPI2[Active Users\nDAU/MAU, Retention]
        KPI3[Total Revenue\nby Market, Currency]
        KPI4[Order Volume\nby Status, Market, Type]
        KPI5[Conversion Rate\nCart→Checkout, Checkout→Paid]
        KPI6[Avg Order Value\nby Market, Type]
        KPI7[Gifts Created\nby Template, Market]
        KPI8[Gift Delivery Rate\nSent→Opened→Viewed]
        KPI9[Inventory Levels\nLow Stock, Out of Stock]
        KPI10[Fulfillment Metrics\nProcessing Time, Delivery Time]
        KPI11[Return Rate\nby Product, Market]
        KPI12[System Health\nAPI Latency, Error Rate, Uptime]
    end

    subgraph Dimensions[Segmentation Dimensions]
        D1[Market: KSA / BD]
        D2[Currency: SAR / BDT]
        D3[Language: AR / EN / BN]
        D4[User Role: Guest / Customer / Admin]
        D5[Product Type: Physical / Digital]
        D6[Time: Hour/Day/Week/Month/Year]
        D7[Channel: Web / Email / WhatsApp / Direct]
    end

    KPIs -.->|Segmented by| Dimensions

    classDef kpi fill:#ffe,stroke:#990,stroke-width:2px;
    classDef dim fill:#eef,stroke:#36f,stroke-width:2px;
    class KPI1,KPI2,KPI3,KPI4,KPI5,KPI6,KPI7,KPI8,KPI9,KPI10,KPI11,KPI12 kpi;
    class D1,D2,D3,D4,D5,D6,D7 dim;
```

---

## 7. Trust Boundaries

```mermaid
flowchart TB
    subgraph Client[Admin Browser]
        Admin
        SuperAdmin
    end

    subgraph Edge[Edge Functions (P9)]
        P9_1
        P9_2
        P9_3
        P9_4
        P9_5
        P9_6
        P9_7
        P9_8
    end

    subgraph Database[PostgreSQL (RLS)]
        DS1
        DS2
        DS3
        DS4
        DS5
        DS6
        DS7
        DS8
    end

    subgraph Vault[Secrets Vault]
        SysConfig[System Config\nPayment Keys, API Secrets]
    end

    subgraph External[External Services]
        P11[P11: Notifications]
    end

    Client -->|HTTPS + Admin Auth| Edge
    Edge -->|Service Key + RLS| Database
    Edge -->|Vault Client| Vault
    Edge -.->|Trigger| P11

    classDef client fill:#ffe,stroke:#990,stroke-width:2px;
    classDef edge fill:#eef,stroke:#36f,stroke-width:2px;
    classDef db fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef vault fill:#fef,stroke:#f3f,stroke-width:2px,stroke-dasharray: 5 5;
    classDef ext fill:#efe,stroke:#393,stroke-width:2px,stroke-dasharray: 5 5;
    class Admin,SuperAdmin client;
    class P9_1,P9_2,P9_3,P9_4,P9_5,P9_6,P9_7,P9_8 edge;
    class DS1,DS2,DS3,DS4,DS5,DS6,DS7,DS8 db;
    class SysConfig vault;
    class P11 ext;
```

**Boundary Rules:**
1. **Client → Edge**: Admin JWT with `role` claim (admin/super_admin), `market_scope` array
2. **Edge → Database**: Service role key, RLS policies enforce:
   - `admin`: `market_id = ANY(market_scope)` on all tables
   - `super_admin`: No market filter, full access
   - Audit logs: Admin reads own market; Super Admin reads all
3. **Edge → Vault**: Only Super Admin processes can read payment gateway secrets, email credentials
4. **Impersonation**: Super Admin only, creates short-lived user token, logged in DS7 with `impersonated_by`
5. **Exports**: Rate limited (5/min), watermarked with admin_id, logged in DS7
6. **Configuration Changes**: Require Super Admin, dual-write to DS7 before DS8, feature flag rollout %

---

## 8. Mermaid Validation

```mermaid
flowchart LR
    test[All Diagrams]
    test -->|Syntax Valid| pass[✅ Render OK]
    classDef pass fill:#bfb,stroke:#333;
    class pass pass;
```

---

*Document: DFD-LEVEL-2-ADMIN.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Parent Process: P9 – Admin Management Console*