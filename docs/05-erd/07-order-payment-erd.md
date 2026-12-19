# OBocas.com – Order & Payment ERD

---

## 1. Order & Payment Diagram

```mermaid
erDiagram
    profiles ||--o{ orders : "places"
    countries ||--o{ orders : "market context"
    orders ||--o{ order_items : "contains"
    order_items ||--|| gift_instances : "links to"
    orders ||--o{ payment_transactions : "paid via"
    payment_transactions ||--o{ payment_events : "logged by"

    orders {
        uuid id PK
        uuid buyer_id FK "profiles.id"
        string market_id FK "countries.id"
        string status "pending, paid, cancelled"
        numeric total_amount
    }

    order_items {
        uuid id PK
        uuid order_id FK "orders.id"
        uuid gift_instance_id FK "gift_instances.id"
        numeric unit_price
    }

    payment_transactions {
        uuid id PK
        uuid order_id FK "orders.id"
        string gateway_name "tap, sslcommerz"
        string transaction_id UK
        string status "success, failed"
    }

    payment_events {
        uuid id PK
        uuid transaction_id FK "payment_transactions.id"
        string event_type "webhook_received"
        jsonb raw_payload
        timestamp created_at
    }
```

---

## 2. Relationship Documentation

| Parent Table | Child Table | Relationship | Explanation |
|--------------|-------------|--------------|-------------|
| profiles | orders | 1:N | A profile can place multiple orders. |
| orders | order_items | 1:N | One order has multiple line items. |
| order_items | gift_instances | 1:1 | Each line item corresponds to exactly one purchased gift instance. |
| orders | payment_transactions| 1:N | One order can have multiple payment attempts (e.g., failed retries). |
| payment_transactions| payment_events | 1:N | One transaction can have multiple webhook event logs. |

---

## 3. Design Notes
- **Order Items:** By linking `order_items` 1:1 to `gift_instances`, we ensure every purchased gift has a definitive financial record.
- **Idempotency:** `payment_transactions.transaction_id` is a Unique Key to prevent re-processing the same webhook event.
