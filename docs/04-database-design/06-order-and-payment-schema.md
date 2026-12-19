# OBocas.com – Order & Payment Schema

---

## 1. Orders (orders)
- **Purpose:** Tracks the financial transaction and purchase lifecycle.
- **Independence:** Frontend never marks an order as paid.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Unique Order ID |
| buyer_id | uuid | FK, NULL | Authenticated buyer (`profiles.id`) or NULL for Guest |
| market_id | uuid | FK, NOT NULL | Market code (`countries.id`: 'KSA' or 'BD') |
| currency_code | text | NOT NULL | SAR or BDT |
| total_amount | numeric(12,2) | NOT NULL | Total payable amount |
| tax_amount | numeric(12,2) | NOT NULL, DEFAULT 0 | VAT/Sales tax |
| discount_amount | numeric(12,2) | NOT NULL, DEFAULT 0 | Coupon/Promotion savings |
| status | text | NOT NULL, DEFAULT 'pending' | `pending`, `processing`, `paid`, `cancelled`, `refunded` |
| payment_intent_id | text | UNIQUE, NULL | Payment gateway reference ID |
| idempotency_key | uuid | UNIQUE, NOT NULL | To prevent duplicate processing |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Order placement time |
| paid_at | timestamptz | NULL | Payment confirmation time |

---

## 2. Order Items (order_items)
- **Purpose:** Connects orders to specific gift instances. Even if a cart has 5 gifts, each is a separate row.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| order_id | uuid | FK, NOT NULL | Parent order (`orders.id`) |
| gift_instance_id | uuid | FK, UNIQUE, NOT NULL | Purchased gift (`gift_instances.id`) |
| unit_price | numeric(12,2) | NOT NULL | Price at time of purchase |
| metadata | jsonb | NULL | Snapshot of template name/type |

---

## 3. Payments & Transactions (payment_transactions)
- **Purpose:** Detailed log of all attempts and webhook events from payment gateways.

| Column | Data Type | Constraint | Description |
|--------|-----------|------------|-------------|
| id | uuid | PK, DEFAULT gen_random_uuid() | |
| order_id | uuid | FK, NOT NULL | Parent order (`orders.id`) |
| gateway_name | text | NOT NULL | `tap` (KSA), `sslcommerz` (BD), `moyasar`, etc. |
| transaction_id | text | UNIQUE, NOT NULL | Gateway transaction reference |
| amount | numeric(12,2) | NOT NULL | Amount processed |
| status | text | NOT NULL | `success`, `failed`, `pending`, `authorized` |
| raw_response | jsonb | NULL | Full webhook payload for debugging |
| verified_via_hmac | boolean | DEFAULT false | Security check flag |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Event time |

---

## 4. Financial Security Principles
- **Webhook Exclusivity:** Order status `paid` is ONLY updated by Supabase Edge Functions verifying HMAC signatures from the payment gateway.
- **Idempotency:** Gateway events are tracked by `transaction_id` and `idempotency_key` to avoid double-charging or double-processing orders.
- **Rounding:** `numeric(12,2)` is used strictly for currency to avoid floating-point errors (SAR/BDT both use 2 decimal places in digital contexts).
