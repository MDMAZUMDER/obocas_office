# OBocas.com – Payment Processing Flow

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant EF as Edge Function
    participant PG as Payment Gateway
    participant WH as Webhook Endpoint
    participant DB as Supabase DB

    FE->>EF: Create Order Request
    EF->>DB: Insert Order (pending)
    EF-->>FE: OrderID + Redirect URL

    FE->>PG: User Payment
    PG->>WH: Webhook (async)
    WH->>WH: HMAC Signature Check
    WH->>DB: Verify Idempotency
    WH->>DB: Update Transaction + Order
    WH->>WH: Trigger Fulfillment
```

### Key Principles
- **Payment Verification Independence:** Frontend never marks orders as paid.
- **Idempotency:** Webhook endpoint checks `DS4: Transactions` before acting to prevent duplicate processing.
- **HMAC:** Required for all incoming gateway callbacks.
