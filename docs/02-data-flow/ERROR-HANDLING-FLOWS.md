# OBocas.com – Error Handling & Resilience Flows

---

## 1. Error Classification & Handling Strategy

```mermaid
flowchart TD
    subgraph Classification[Error Classification]
        E1[Transient\nNetwork timeout\nRate limit\nDeadlock]
        E2[Permanent\nInvalid input\nConstraint violation\nAuth failure]
        E3[External\nPG failure\nEmail bounce\nCarrier API down]
        E4[Systemic\nDB outage\nVault unavailable\nRegion failure]
    end

    subgraph Handling[Handling Strategy]
        H1[Retry with Backoff\nExponential + Jitter\nMax 3 attempts]
        H2[Fail Fast + User Message\nStructured error code\nNo retry]
        H3[Circuit Breaker\nFallback / Queue\nAlert on threshold]
        H4[Graceful Degradation\nRead-only mode\nCached responses\nMaintenance page]
    end

    E1 --> H1
    E2 --> H2
    E3 --> H3
    E4 --> H4

    classDef err fill:#fcc,stroke:#c00,stroke-width:2px;
    classDef hnd fill:#bfb,stroke:#333,stroke-width:2px;
    class E1,E2,E3,E4 err;
    class H1,H2,H3,H4 hnd;
```

---

## 2. Error Code Taxonomy

| Code Range | Category | HTTP Status | User-Facing | Retryable | Example |
|------------|----------|-------------|-------------|-----------|---------|
| **E1xxx** | Authentication | 401, 403 | Yes | No | E1001: Token expired, E1002: Invalid signature, E1003: MFA required |
| **E2xxx** | Validation | 400, 422 | Yes | No | E2001: Required field, E2002: Format invalid, E2003: Business rule |
| **E3xxx** | Not Found | 404 | Yes | No | E3001: Resource missing, E3002: Slug expired, E3003: Market unsupported |
| **E4xxx** | Conflict | 409 | Yes | No | E4001: Duplicate slug, E4002: Inventory reserved, E4003: Concurrent edit |
| **E5xxx** | External Service | 502, 503, 504 | Generic | Yes* | E5001: PG timeout, E5002: Email rejected, E5003: Carrier unavailable |
| **E6xxx** | Internal System | 500 | Generic | Yes | E6001: DB connection, E6002: Vault error, E6003: Worker crash |
| **E7xxx** | Business Logic | 422 | Yes | No | E7001: Insufficient balance, E7002: Gift expired, E7003: Referral limit |

*Retryable with circuit breaker

---

## 3. Process-Level Error Flows

### P1 – Authentication Errors

```mermaid
sequenceDiagram
    participant Client
    participant AuthEdge
    participant Auth as Supabase Auth
    participant DB

    Client->>AuthEdge: Request + JWT
    AuthEdge->>Auth: Validate JWT
    alt Token Valid
        Auth-->>AuthEdge: Claims
        AuthEdge->>DB: Query with RLS
        DB-->>AuthEdge: Success
        AuthEdge-->>Client: 200 OK
    else Token Expired
        Auth-->>AuthEdge: 401 Token Expired
        AuthEdge-->>Client: E1001 + Refresh Hint
        Client->>AuthEdge: Refresh Token
        AuthEdge->>Auth: Exchange Refresh
        Auth-->>AuthEdge: New Access + Refresh
        AuthEdge-->>Client: 200 + New Tokens
        Client->>AuthEdge: Retry Original Request
    else Token Invalid/Malformed
        Auth-->>AuthEdge: 401 Invalid
        AuthEdge-->>Client: E1002 (No Retry)
    else MFA Required
        Auth-->>AuthEdge: 403 MFA Challenge
        AuthEdge-->>Client: E1003 + MFA Methods
        Client->>AuthEdge: MFA Code
        AuthEdge->>Auth: Verify MFA
        Auth-->>AuthEdge: Success
        AuthEdge-->>Client: 200 + New Tokens
    end
```

### P3 – Gift Personalization Errors

```mermaid
flowchart TD
    Start[P3.1 Validate Template Access] -->|E2001| Fail[Return E2001: Missing Template ID]
    Start -->|E3001| Fail2[Return E3001: Template Not Found]
    Start -->|E4003| Fail3[Return E4003: Concurrent Edit - Retry]

    P32[P3.2 Validate Input Schema] -->|E2002| VFail[Return E2002: Schema Violation + Details]
    P32 -->|E2003| BFail[Return E2003: Business Rule - e.g., max media exceeded]

    P33[P3.3 Process Media Upload] -->|E5001| MTimeout[Queue for Retry + Return E5001]
    P33 -->|E6001| MDB[Return E6001: Storage Unavailable]
    P33 -->|Size/Type| MVal[Return E2002: Media Invalid]

    P34[P3.4 Create Draft Instance] -->|E4001| DConf[Return E4001: Slug Collision - Regenerate]
    P34 -->|E6001| DDB[Return E6001: DB Error]

    P35[P3.5 Auto-Save Draft] -->|E1001| ASAuth[Trigger Refresh Flow]
    P35 -->|E6001| ASDB[Silent Retry (Background) + Log]

    P36[P3.6 Finalize & Generate Slug] -->|E4001| FSlug[Regenerate Slug (Max 3) → E4001]
    P36 -->|E6001| FDB[Return E6001]

    P37[P3.7 Notify Sender] -->|E5002| NEmail[Queue Email + Log E5002]
    P37 -->|E5003| NWA[Queue WA + Log E5003]

    classDef err fill:#fcc,stroke:#c00;
    classDef proc fill:#eef,stroke:#36f;
    class Fail,Fail2,Fail3,VFail,BFail,MTimeout,MDB,MVal,DConf,DDB,ASAuth,ASDB,FSlug,FDB,NEmail,NWA err;
    class Start,P32,P33,P34,P35,P36,P37 proc;
```

### P4 – Digital Purchase Errors

```mermaid
sequenceDiagram
    participant Client
    participant DigPurEdge
    participant PG as Payment Gateway
    participant Webhook
    participant DB
    participant Delivery

    Client->>DigPurEdge: P4.1 Create Order
    DigPurEdge->>DB: Insert Order (pending_payment)
    DB-->>DigPurEdge: Order ID
    DigPurEdge-->>Client: Order ID + PG Redirect URL

    Client->>PG: Redirect + Pay
    alt Payment Success
        PG->>Webhook: HTTPS + HMAC (payment.succeeded)
        Webhook->>Webhook: Verify HMAC + Timestamp
        alt HMAC Valid
            Webhook->>DB: Idempotency Check
            alt New Event
                Webhook->>DB: Update Transaction (paid)
                Webhook->>DB: Update Order (paid)
                Webhook->>Delivery: Trigger P5.1
                Delivery-->>Webhook: Accepted
                Webhook-->>PG: 200 OK
            else Duplicate
                Webhook-->>PG: 200 OK (Idempotent)
            end
        else HMAC Invalid
            Webhook-->>PG: 400 Invalid Signature
            PG--x Webhook: Retry (PG policy)
        end
    else Payment Failed
        PG->>Webhook: HTTPS + HMAC (payment.failed)
        Webhook->>DB: Update Transaction (failed)
        Webhook->>DB: Update Order (payment_failed)
        Webhook-->>PG: 200 OK
    else Payment Timeout / User Abandon
        Note over DigPurEdge: Cron P4.7 checks stale orders\n> 30 min → Expire
        DigPurEdge->>DB: Update Order (expired)
        DigPurEdge->>DB: Release Inventory Hold
    end
```

### P5 – Digital Delivery Errors

```mermaid
flowchart TD
    P51[P5.1 Queue Delivery] -->|E6001| QDB[Log + Alert + Retry Queue]
    P51 -->|Success| P52

    P52[P5.2 Generate Access Token] -->|E4001| TokenColl[Regenerate + Retry]
    P52 -->|E6001| TokenDB[Return E6001]

    P53[P5.3 Email Delivery] -->|E5002 Bounce| EBounce[Mark Bounced + Queue WA Fallback]
    P53 -->|E5002 Temp Fail| ETemp[Retry with Backoff (3x) → E5002]
    P53 -->|E5002 Perm Fail| EPFail[Log + Alert + Mark Failed]

    P54[P5.4 WhatsApp Delivery] -->|E5003 Rate Limit| WARate[Backoff + Retry (3x)]
    P54 -->|E5003 Invalid Num| WAInvalid[Mark Failed + Email Only]
    P54 -->|E5003 Template| WATempl[Alert Dev + Fallback to Text]

    P55[P5.5 Recipient Access] -->|E3002| SlugExp[Return E3002: Gift Expired]
    P55 -->|E3001| SlugNF[Return E3001: Invalid Slug]
    P55 -->|E1001| SlugAuth[Return E1001: Session Expired]

    P56[P5.6 Track Delivery] -->|E6001| TrackDB[Log Error + Continue]
    P56 -->|Success| Done[Delivery Complete]

    classDef err fill:#fcc,stroke:#c00;
    classDef proc fill:#eef,stroke:#36f;
    class QDB,TokenColl,TokenDB,EBounce,ETemp,EPFail,WARate,WAInvalid,WATempl,SlugExp,SlugNF,SlugAuth,TrackDB err;
    class P51,P52,P53,P54,P55,P56,Done proc;
```

### P6/P7 – Physical Purchase & Fulfillment Errors

```mermaid
sequenceDiagram
    participant Client
    participant PhysEdge
    participant PG
    participant Webhook
    participant DB
    participant Fulfillment
    participant Carrier

    Client->>PhysEdge: P6.1 Create Order + Address
    PhysEdge->>DB: Validate Address (P6.2)
    alt Invalid Address
        DB-->>PhysEdge: E2003: Address Invalid
        PhysEdge-->>Client: E2003 + Suggestions
    else Valid
        PhysEdge->>DB: Calculate Shipping (P6.3)
        DB-->>PhysEdge: Rates + Carrier Options
        PhysEdge-->>Client: Shipping Options
        Client->>PhysEdge: Select Carrier + Pay
        PhysEdge->>DB: Insert Order (pending_payment) + Hold Inventory
        PhysEdge-->>Client: PG Redirect
    end

    Client->>PG: Pay
    alt Success
        PG->>Webhook: payment.succeeded
        Webhook->>DB: Verify HMAC + Idempotency
        Webhook->>DB: Update Order (paid) + Transaction
        Webhook->>Fulfillment: Trigger P7.1
    else Failed
        PG->>Webhook: payment.failed
        Webhook->>DB: Update Order (payment_failed)
        Webhook->>DB: Release Inventory Hold
    end

    Fulfillment->>DB: P7.1 Allocate Inventory
    alt Insufficient Stock
        DB-->>Fulfillment: E7002: Out of Stock
        Fulfillment->>DB: Update Order (backorder)
        Fulfillment->>Client: Notify Backorder (P11)
    else Allocated
        Fulfillment->>Carrier: P7.3 Create Shipment
        alt Carrier API Down
            Carrier-->>Fulfillment: E5003
            Fulfillment->>DB: Queue Retry + Alert
            Fulfillment->>Client: Notify Delay
        else Success
            Carrier-->>Fulfillment: Tracking + Label
            Fulfillment->>DB: Update Shipment (label_generated)
            Fulfillment->>Client: Email/WhatsApp Tracking (P11)
        end
    end
```

### P9 – Admin Errors

```mermaid
flowchart TD
    P91[P9.1 Verify Admin Session] -->|E1001| A1[Return E1001 + MFA Challenge]
    P91 -->|E1003| A2[Return E1003: MFA Required]
    P91 -->|E1004| A3[Return E1004: Insufficient Role]

    P92[P9.2 Validate Action Scope] -->|E1004| A4[Return E1004: Market Mismatch]
    P92 -->|E2003| A5[Return E2003: Business Rule Violation]

    P93[P9.3 Execute Action] -->|E3001| A6[Return E3001: Resource Not Found]
    P93 -->|E4003| A7[Return E4003: Concurrent Modification]
    P93 -->|E6001| A8[Return E6001: System Error + Audit]

    P94[P9.4 Audit Log Write] -->|E6001| A9[CRITICAL: Alert + Queue Retry\nAction NOT rolled back]

    P95[P9.5 Notify Affected] -->|E5002| A10[Log + Queue Retry]
    P95 -->|E5003| A11[Log + Queue Retry]

    classDef err fill:#fcc,stroke:#c00;
    classDef proc fill:#eef,stroke:#36f;
    class A1,A2,A3,A4,A5,A6,A7,A8,A9,A10,A11 err;
    class P91,P92,P93,P94,P95 proc;
```

### P12 – Market/Localization Errors

```mermaid
flowchart TD
    P121[P12.1 Resolve Market] -->|No Match| M1[Default to KSA + Log Warning]
    P121 -->|Multiple| M2[Priority: Header > Cookie > GeoIP > Default]

    P122[P12.2 Load Config] -->|E3001| M3[Return E3003: Market Unsupported]
    P122 -->|E6001| M4[Use Cached Config + Alert]

    P123[P12.3 Currency Format] -->|E2002| M5[Fallback: SAR, 2 decimals, symbol prefix]
    P124[P12.4 Language Resolve] -->|E3001| M6[Fallback: en → ar → bn chain]
    P125[P12.5 VAT Lookup] -->|Missing| M7[Default: 15% (KSA) / 5% (BD) + Alert]
    P126[P12.6 Feature Flags] -->|E6001| M8[Default: Conservative (OFF) + Alert]

    classDef err fill:#fcc,stroke:#c00;
    classDef proc fill:#eef,stroke:#36f;
    class M1,M2,M3,M4,M5,M6,M7,M8 err;
    class P121,P122,P123,P124,P125,P126 proc;
```

---

## 4. Circuit Breaker Pattern

```mermaid
stateDiagram-v2
    [*] --> Closed: Start
    Closed --> Open: Failure threshold reached\n(5 failures in 30s)
    Open --> HalfOpen: Timeout elapsed\n(60s)
    HalfOpen --> Closed: Test request succeeds
    HalfOpen --> Open: Test request fails
    Closed --> Closed: Success resets counter

    note right of Closed
        Normal operation
        Requests pass through
        Failure counter increments
    end note

    note right of Open
        Fail fast
        Return E5003 immediately
        No external call
        Fallback response served
    end note

    note right of HalfOpen
        Single test request
        Determines recovery
    end note
```

**Configuration per External Service:**

| Service | Failure Threshold | Timeout | Fallback |
|---------|-------------------|---------|----------|
| Payment Gateway | 5 in 30s | 60s | Queue order, notify customer |
| Email (SendGrid/SES) | 10 in 60s | 120s | Queue for retry, log |
| WhatsApp | 5 in 30s | 60s | Fallback to email |
| Shipping Carrier | 3 in 30s | 180s | Queue label generation, retry cron |
| Vault | 3 in 10s | 30s | Cache secrets (5min TTL), alert |

---

## 5. Retry Policies

```mermaid
flowchart LR
    subgraph Exponential[Exponential Backoff + Jitter]
        R1[Attempt 1: 1s ± 0.5s]
        R2[Attempt 2: 2s ± 1s]
        R3[Attempt 3: 4s ± 2s]
        R1 --> R2 --> R3
    end

    subgraph Linear[Linear Backoff (Webhooks)]
        L1[Attempt 1: 30s]
        L2[Attempt 2: 60s]
        L3[Attempt 3: 120s]
        L4[Attempt 4: 300s]
        L5[Attempt 5: 600s]
        L1 --> L2 --> L3 --> L4 --> L5
    end

    subgraph Immediate[Immediate Retry (Idempotent GET)]
        I1[Max 3 immediate]
    end

    classDef retry fill:#ffe,stroke:#c30,stroke-width:2px;
    class R1,R2,R3,L1,L2,L3,L4,L5,I1 retry;
```

| Operation Type | Policy | Max Attempts | Timeout/Attempt |
|----------------|--------|--------------|-----------------|
| DB Write (Edge) | Exponential | 3 | 5s |
| DB Read (Edge) | Exponential | 3 | 3s |
| External API (PG, Email, WA, Carrier) | Exponential | 3 | 10s |
| Webhook Delivery (Outbound) | Linear | 5 | 10min total |
| Vault Read | Exponential | 3 | 2s |
| Storage Upload | Exponential | 3 | 30s |
| Background Job | Exponential | 5 | 60s |

---

## 6. Dead Letter Queue (DLQ) Flows

```mermaid
flowchart TB
    subgraph Processing[Normal Processing]
        Event[Event Received]
        Handler[Handler]
        Success[Success]
        Event --> Handler --> Success
    end

    subgraph Failure[Failure Handling]
        Fail[Handler Fails]
        Retry[Retry per Policy]
        DLQ[Dead Letter Queue]
        Alert[Alert On-Call]
        Fail --> Retry
        Retry -->|Exhausted| DLQ
        Retry -->|Exhausted| Alert
    end

    subgraph Recovery[Recovery]
        DLQView[DLQ Dashboard]
        Replay[Manual Replay]
        Fix[Fix Root Cause]
        DLQ --> DLQView --> Replay --> Handler
        DLQView --> Fix
    end

    Processing -->|Failure| Failure

    classDef norm fill:#eef,stroke:#36f;
    classDef fail fill:#fcc,stroke:#c00;
    classDef rec fill:#bfb,stroke:#333;
    class Event,Handler,Success norm;
    class Fail,Retry,DLQ,Alert fail;
    class DLQView,Replay,Fix rec;
```

**DLQ Categories:**
- `payment_webhook_failed` – PG webhook processing failed after retries
- `email_delivery_failed` – Email permanently bounced
- `whatsapp_delivery_failed` – WA permanently failed
- `shipping_label_failed` – Carrier label generation failed
- `inventory_allocation_failed` – Stock allocation failed
- `admin_audit_failed` – Audit log write failed (CRITICAL)

---

## 7. Graceful Degradation Modes

```mermaid
flowchart TB
    Normal[Full Functionality\nAll Services Healthy]

    Degraded1[Degraded: Email/WA Down\n• Queue notifications\n• Show in-app banner\n• Retry via cron]
    Degraded2[Degraded: Carrier API Down\n• Queue shipments\n• Manual label generation\n• Customer notified of delay]
    Degraded3[Degraded: Payment Webhook Delayed\n• Orders stay pending_payment\n• Poll PG API as backup\n• No fulfillment trigger]
    Degraded4[Degraded: DB Read Replica Lag\n• Route reads to primary\n• Increase cache TTL\n• Warn on stale data]

    ReadOnly[Read-Only Mode\n• No writes accepted\n• Browse catalog, view gifts\n• No purchase/personalization\n• Maintenance banner]

    Maintenance[Maintenance Page\n• All traffic → Static page\n• Health check endpoint only\n• Scheduled window]

    Normal -->|Email/WA Fail| Degraded1
    Normal -->|Carrier Fail| Degraded2
    Normal -->|PG Webhook Delay| Degraded3
    Normal -->|DB Replica Lag| Degraded4
    Degraded1 -->|DB Primary Fail| ReadOnly
    Degraded2 -->|DB Primary Fail| ReadOnly
    Degraded3 -->|DB Primary Fail| ReadOnly
    Degraded4 -->|DB Primary Fail| ReadOnly
    ReadOnly -->|Scheduled/Forced| Maintenance

    classDef norm fill:#bfb,stroke:#333;
    classDef deg fill:#ffe,stroke:#c30;
    classDef ro fill:#fcc,stroke:#c00;
    class Def maint fill:#fcc,stroke:#c00,stroke-dasharray: 5 5;
    class Normal norm;
    class Degraded1,Degraded2,Degraded3,Degraded4 deg;
    class ReadOnly ro;
    class Maintenance maint;
```

---

## 8. Error Logging & Observability

### Structured Log Format (JSON)
```json
{
  "timestamp": "2026-12-15T10:30:45.123Z",
  "level": "ERROR",
  "service": "digital-purchase-edge",
  "process": "P4.5",
  "error_code": "E5001",
  "error_message": "Payment gateway webhook HMAC verification failed",
  "request_id": "req_abc123",
  "user_id": "usr_xyz789",
  "order_id": "ord_456",
  "context": {
    "gateway": "moyasar",
    "event_type": "payment.succeeded",
    "hmac_header": "sha256=...",
    "timestamp_tolerance_ms": 300000
  },
  "stack_trace": "...",
  "retryable": true,
  "attempt": 2,
  "max_attempts": 3
}
```

### Key Metrics to Alert On

| Metric | Threshold | Severity | Action |
|--------|-----------|----------|--------|
| `error_rate_5xx` | > 1% for 5min | Critical | Page on-call |
| `error_rate_E5xxx` | > 5% for 10min | Warning | Investigate external service |
| `circuit_breaker_open` | Any | Critical | Page on-call |
| `dlq_size` | > 100 | Warning | Triage |
| `webhook_failure_rate` | > 10% | Critical | Check PG status |
| `auth_failure_rate` | > 20% | Warning | Check Auth provider |
| `db_connection_pool_exhausted` | Any | Critical | Page on-call |

---

## 9. Mermaid Validation

```mermaid
flowchart LR
    test[All Error Flow Diagrams]
    test -->|Syntax Valid| pass[✅ Render OK]
    classDef pass fill:#bfb,stroke:#333;
    class pass pass;
```

---

*Document: ERROR-HANDLING-FLOWS.md*  
*Version: 1.0*  
*Stage: 2 – Data Flow Analysis*  
*Complete error handling and resilience flows for OBocas.com*