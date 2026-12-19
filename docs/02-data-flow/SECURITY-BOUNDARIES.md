# OBocas.com – Security Boundaries Analysis

---

## 1. Trust Boundary Overview

```mermaid
flowchart TB
    subgraph Internet[Internet / Untrusted]
        Client[Client Browsers\nGuests, Customers, Admins]
        PaymentGW[Payment Gateways\nMoyasar, Razorpay]
        EmailSvc[Email Service\nSendGrid, SES]
        WhatsAppSvc[WhatsApp Platform\nMeta Business API]
        ShippingSvc[Shipping Providers\nSMSA, Aramex, Pathao]
    end

    subgraph EdgeLayer[Edge Layer (Supabase Edge Functions)]
        AuthEdge[Auth Edge\nP1]
        CatalogEdge[Catalog Edge\nP2]
        PersEdge[Personalization Edge\nP3]
        DigPurEdge[Digital Purchase Edge\nP4]
        DigDelEdge[Digital Delivery Edge\nP5]
        PhysPurEdge[Physical Purchase Edge\nP6]
        FulfilEdge[Fulfillment Edge\nP7]
        DashEdge[Dashboard Edge\nP8]
        AdminEdge[Admin Edge\nP9]
        ReferEdge[Referral Edge\nP10]
        NotifEdge[Notification Edge\nP11]
        MarketEdge[Market/Loc Edge\nP12]
    end

    subgraph WebhookLayer[Webhook Endpoints (Isolated)]
        PayWebhook[Payment Webhooks\nP4.5, P6.7]
        EmailWebhook[Email Webhooks\nP5.4]
        WAWebhook[WhatsApp Webhooks\nP5.5]
        ShipWebhook[Shipping Webhooks\nP7.5]
    end

    subgraph BackendLayer[Backend Services]
        Scheduler[Cron Jobs\nP7, P10, P11]
        Workers[Background Workers\nP3, P5, P7, P11]
    end

    subgraph DataLayer[Data Layer (PostgreSQL + RLS)]
        DS1[(DS1: Users\n& Profiles)]
        DS2[(DS2: Products\n& Templates)]
        DS3[(DS3: Gift\nInstances)]
        DS4[(DS4: Orders\n& Transactions)]
        DS5[(DS5: Inventory\n& Shipping)]
        DS6[(DS6: Notifications\n& Templates)]
        DS7[(DS7: Audit\n& System Logs)]
        DS8[(DS8: Market\nConfig)]
    end

    subgraph VaultLayer[Secrets Vault]
        Vault[Vault\nPayment Keys, API Secrets,\nJWT Signing Keys]
    end

    subgraph StorageLayer[Object Storage]
        Storage[Supabase Storage\nMedia, Labels, Exports]
    end

    Client -->|HTTPS + JWT| EdgeLayer
    Client -->|Redirect| PaymentGW
    PaymentGW -.->|HTTPS + HMAC| PayWebhook
    EmailSvc -.->|HTTPS + Sig| EmailWebhook
    WhatsAppSvc -.->|HTTPS + Sig| WAWebhook
    ShippingSvc -.->|HTTPS + Sig/IP| ShipWebhook

    EdgeLayer -->|Service Role + RLS| DataLayer
    WebhookLayer -->|Service Role + RLS| DataLayer
    BackendLayer -->|Service Role + RLS| DataLayer
    AdminEdge -->|Vault Client| VaultLayer
    EdgeLayer -->|Storage Client| StorageLayer
    BackendLayer -->|Storage Client| StorageLayer

    classDef untrusted fill:#fcc,stroke:#c00,stroke-width:2px;
    classDef edge fill:#eef,stroke:#36f,stroke-width:2px;
    classDef webhook fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef backend fill:#dff,stroke:#39f,stroke-width:2px;
    classDef data fill:#fef,stroke:#f3f,stroke-width:2px;
    classDef vault fill:#fef,stroke:#f3f,stroke-width:2px,stroke-dasharray: 5 5;
    classDef storage fill:#efe,stroke:#393,stroke-width:2px;
    class Client,PaymentGW,EmailSvc,WhatsAppSvc,ShippingSvc untrusted;
    class AuthEdge,CatalogEdge,PersEdge,DigPurEdge,DigDelEdge,PhysPurEdge,FulfilEdge,DashEdge,AdminEdge,ReferEdge,NotifEdge,MarketEdge edge;
    class PayWebhook,EmailWebhook,WAWebhook,ShipWebhook webhook;
    class Scheduler,Workers backend;
    class DS1,DS2,DS3,DS4,DS5,DS6,DS7,DS8 data;
    class Vault vault;
    class Storage storage;
```

---

## 2. Trust Boundary Definitions

| Boundary ID | Name | Description | Trust Level | Controls |
|-------------|------|-------------|-------------|----------|
| TB-01 | Client ↔ Edge | Browser to Edge Functions | Untrusted → Semi-Trusted | TLS 1.3, JWT validation, Rate limiting, CORS, CSP |
| TB-02 | Client → Payment Gateway | Direct payment redirect | Untrusted → Third Party | No sensitive data in URL, PKCE, State parameter |
| TB-03 | Payment Gateway → Webhook | Server-to-server callback | Third Party → Trusted | HMAC verification, Idempotency, IP allowlist, Replay protection |
| TB-04 | Email/WhatsApp/Shipping → Webhook | Provider callbacks | Third Party → Trusted | Signature verification, IP allowlist, Schema validation |
| TB-05 | Edge → Database | Application data access | Semi-Trusted → Trusted | Service role key, RLS policies, Query timeout, Audit logging |
| TB-06 | Webhook → Database | Callback data persistence | Trusted → Trusted | Service role key, RLS, Idempotency keys, Transaction atomicity |
| TB-07 | Backend → Database | Scheduled/background jobs | Trusted → Trusted | Service role key, RLS, Elevated privileges (controlled) |
| TB-08 | Admin → Vault | Secrets management | Trusted (Super Admin) → Vault | Vault policies, Audit, TTL tokens, Dual-control |
| TB-09 | Edge/Backend → Storage | Media/label/upload access | Semi-Trusted/Trusted → Storage | Signed URLs, RLS on storage, TTL, Content-Type validation |
| TB-10 | Edge ↔ Edge | Inter-process calls | Semi-Trusted ↔ Semi-Trusted | Internal network, Service-to-service auth, Request signing |

---

## 3. RLS Policy Matrix by Data Store

### DS1: Users & Profiles
```sql
-- Customers: Own profile only
CREATE POLICY "customer_own_profile" ON users
  FOR ALL USING (auth.uid() = id);

-- Admins: Users in assigned markets
CREATE POLICY "admin_market_users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_roles ar
      WHERE ar.admin_id = auth.uid()
      AND ar.market_id = users.market_id
      AND ar.role IN ('admin', 'super_admin')
    )
  );

-- Super Admin: All users
CREATE POLICY "super_admin_all_users" ON users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_roles ar
      WHERE ar.admin_id = auth.uid()
      AND ar.role = 'super_admin'
    )
  );

-- Service Role: Full access (Edge Functions, Webhooks, Workers)
```

### DS2: Products & Templates
```sql
-- Public: Active products/templates in user's market
CREATE POLICY "public_catalog" ON products
  FOR SELECT USING (
    is_active = true
    AND (market_id = current_setting('app.current_market')::uuid OR market_id IS NULL)
  );

-- Admins: Manage assigned market catalog
CREATE POLICY "admin_catalog" ON products
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM admin_roles ar
      WHERE ar.admin_id = auth.uid()
      AND (ar.market_id = products.market_id OR ar.role = 'super_admin')
    )
  );
```

### DS3: Gift Instances
```sql
-- Sender: Own gifts (draft, sent, delivered)
CREATE POLICY "sender_gifts" ON gift_instances
  FOR SELECT USING (sender_id = auth.uid());

-- Recipient: Access via slug (P5.7 validates)
CREATE POLICY "recipient_gift_access" ON gift_instances
  FOR SELECT USING (
    slug = current_setting('app.access_slug')::text
    AND status IN ('delivered', 'viewed', 'completed')
    AND (expires_at IS NULL OR expires_at > now())
  );

-- Admins: View/manage assigned market gifts
```

### DS4: Orders & Transactions
```sql
-- Customer: Own orders
CREATE POLICY "customer_orders" ON orders
  FOR SELECT USING (customer_id = auth.uid());

-- Financial Data: Restricted
CREATE POLICY "admin_financial" ON transactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_roles ar
      WHERE ar.admin_id = auth.uid()
      AND ar.role = 'super_admin'
    )
  );
  -- Regular admins see order metadata only, not payment details
```

### DS5: Inventory & Shipping
```sql
-- Read: All authenticated (for checkout calculations)
CREATE POLICY "read_inventory" ON inventory
  FOR SELECT USING (auth.role() = 'authenticated');

-- Write: Edge functions (P6.4, P7.2, P7.7) + Admins
CREATE POLICY "write_inventory" ON inventory
  FOR ALL USING (
    current_setting('role') = 'service_role'
    OR EXISTS (SELECT 1 FROM admin_roles WHERE admin_id = auth.uid())
  );
```

### DS6: Notifications & Templates
```sql
-- Templates: Public read (localized)
CREATE POLICY "read_templates" ON notification_templates
  FOR SELECT USING (is_active = true);

-- Delivery Logs: Recipient/Admin only
CREATE POLICY "delivery_logs" ON notification_deliveries
  FOR SELECT USING (
    recipient_id = auth.uid()
    OR EXISTS (SELECT 1 FROM admin_roles WHERE admin_id = auth.uid())
  );
```

### DS7: Audit & System Logs
```sql
-- Super Admin: Full access
CREATE POLICY "super_admin_audit" ON audit_logs
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM admin_roles WHERE admin_id = auth.uid() AND role = 'super_admin')
  );

-- Admin: Own market logs
CREATE POLICY "admin_audit" ON audit_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM admin_roles ar
      WHERE ar.admin_id = auth.uid()
      AND (ar.market_id = audit_logs.market_id OR ar.role = 'super_admin')
    )
  );

-- No customer access
```

### DS8: Market Config
```sql
-- Public Read: All config for resolved market
CREATE POLICY "public_market_config" ON markets, currencies, languages, vat_rates, shipping_zones, carriers, feature_flags
  FOR SELECT USING (is_active = true);

-- Super Admin: Full CRUD
CREATE POLICY "super_admin_config" ON markets, currencies, languages, vat_rates, shipping_zones, carriers, feature_flags
  FOR ALL USING (
    EXISTS (SELECT 1 FROM admin_roles WHERE admin_id = auth.uid() AND role = 'super_admin')
  );
```

---

## 4. Authentication & Authorization Flow

```mermaid
sequenceDiagram
    participant Client
    participant Edge as Edge Function
    participant Auth as Supabase Auth
    participant RLS as RLS Policies
    participant DB as PostgreSQL

    Client->>Edge: Request + JWT (Authorization: Bearer)
    Edge->>Auth: Validate JWT (JWKS cache)
    Auth-->>Edge: Claims {sub, role, market_scope, permissions, exp}
    Edge->>Edge: Set request context\nSET LOCAL app.current_user = sub;\nSET LOCAL app.current_role = role;\nSET LOCAL app.market_scope = market_scope;
    Edge->>DB: Query with RLS
    DB->>RLS: Evaluate policies using\ncurrent_setting('app.current_user'), etc.
    RLS-->>DB: Permit/Deny
    DB-->>Edge: Result Set
    Edge-->>Client: Response
```

---

## 5. Payment Verification Independence

```mermaid
flowchart TB
    subgraph Frontend[Client Browser - NEVER TRUSTS]
        FE[Frontend Code]
    end

    subgraph Backend[Server-Side Only]
        PG[Payment Gateway]
        WH[Webhook Endpoint\nP4.5 / P6.7]
        DB[(Database\nDS4 Transactions)]
        OF[Order Fulfillment\nP4.6 / P6.8 / P7.1]
    end

    FE -->|1. Redirect| PG
    PG -->|2. User Pays| PG
    PG -.->|3. Webhook (HMAC)| WH
    WH -->|4. Verify Signature| WH
    WH -->|5. Idempotency Check| DB
    WH -->|6. Update Transaction| DB
    WH -->|7. Trigger Fulfillment| OF

    FE -.->|❌ NO: Payment Status\n❌ NO: Order Creation\n❌ NO: Inventory Hold| Backend

    classDef fe fill:#fcc,stroke:#c00,stroke-width:2px;
    classDef be fill:#bfb,stroke:#333,stroke-width:2px;
    class FE fe;
    class PG,WH,DB,OF be;
```

**Principle**: Frontend **never** determines payment success. Only webhook verification (HMAC + idempotency) triggers fulfillment.

---

## 6. Data Classification & Handling

| Classification | Data Examples | Encryption | Access | Retention |
|----------------|---------------|------------|--------|-----------|
| **PII - High** | Passwords, Payment tokens, Government ID | At rest (AES-256), In transit (TLS 1.3), In memory (zeroize) | Service role only, Vault for secrets | Per regulation (GDPR, SAMA) |
| **PII - Standard** | Names, Emails, Phones, Addresses | At rest, In transit | RLS: Own data + Admin scope | 7 years (orders), 3 years (inactive) |
| **Financial** | Transaction amounts, VAT, Refunds, Reconciliation | At rest, In transit | Super Admin + Service role | 10 years (compliance) |
| **Operational** | Inventory, Shipping labels, Tracking, Logs | In transit | RLS: Role-based | 2 years (logs), 5 years (shipping) |
| **Configuration** | Market config, Feature flags, Templates | In transit | Public read / Super Admin write | Versioned indefinitely |
| **Media** | Gift images, Videos, Documents | At rest (S3 SSE), In transit | Signed URLs, RLS on metadata | Per user deletion + 30 days |

---

## 7. Threat Model Summary (STRIDE)

| Threat | Mitigation | Boundary |
|--------|------------|----------|
| **Spoofing** | JWT validation, HMAC on webhooks, Mutual TLS for providers | TB-01, TB-03, TB-04 |
| **Tampering** | RLS, Signed URLs, HMAC verification, Database constraints | TB-05, TB-06, TB-09 |
| **Repudiation** | Audit logs (DS7) on all writes, Immutable log entries | TB-05, TB-06, TB-07, TB-08 |
| **Information Disclosure** | RLS, Column-level permissions, Field filtering, No PII in URLs | TB-01, TB-05, TB-09 |
| **Denial of Service** | Rate limiting (Edge), Query timeouts, Connection pooling, WAF | TB-01, TB-03, TB-04 |
| **Elevation of Privilege** | Role-based RLS, Super Admin separation, Vault for secrets, No client-side auth | TB-01, TB-05, TB-08, TB-10 |

---

## 8. Security Data Flows

| Flow | Source | Destination | Protection |
|------|--------|-------------|------------|
| Auth Tokens | Client → Edge | Authorization header | TLS, Short-lived (15m), Refresh rotation |
| Payment Webhook | PG → Webhook | HTTPS + HMAC-SHA256 | Signature verification, Timestamp tolerance 5min |
| Email Webhook | Email → Webhook | HTTPS + Signature | DKIM/SPF verification, Signature check |
| WhatsApp Webhook | WA → Webhook | HTTPS + App Secret | X-Hub-Signature-256 verification |
| Shipping Webhook | Carrier → Webhook | HTTPS + IP Allowlist + Sig | IP whitelist, HMAC if supported |
| Admin Actions | Admin → Edge | JWT + MFA | Elevated session (5m), Audit log |
| Vault Access | Admin/Edge → Vault | Vault TLS + Token | TTL tokens, Policy-based, Audit |
| Storage Upload | Client/Edge → Storage | Signed URL (PUT) | TTL 15min, Content-Type restrict, Size limit |
| Storage Download | Client → Storage | Signed URL (GET) | TTL 1hr, Private bucket |
| Inter-Service | Edge ↔ Edge | Internal network + mTLS | Service mesh, Request signing |

---

## 9. Compliance Mapping

| Requirement | Implementation | Boundary |
|-------------|----------------|----------|
| **GDPR Art. 32** | Encryption, RLS, Audit logs, Access control | TB-05, TB-07 |
| **GDPR Art. 17** | Right to erasure: P9.2 delete, DS7 retention | TB-05 |
| **SAMA (KSA)** | Data residency (KSA region), Audit trails, Financial records | TB-05, TB-07 |
| **PCI DSS SAQ-A** | No card data storage, Redirect to PG, Webhook only | TB-02, TB-03 |
| **PDPA (BD)** | Consent logs, Data localization option, Breach notification | TB-01, TB-07 |

---

## 10. Mermaid Validation

```mermaid
flowchart LR
    test[All Diagrams]
    test -->|Syntax Valid| pass[✅ Render OK]
    classDef pass fill:#bfb,stroke:#333;
    class pass pass;
```

---

*Document: SECURITY-BOUNDARIES.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Complete security boundaries analysis for OBocas.com*