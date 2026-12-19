# OBocas.com – Physical Gift Purchase Journey

---

## 1. Physical Product Purchase Flow

```mermaid
flowchart TD
    Start[Browse Products] --> Select[Select Product & Variations]
    Select --> Stock{In Stock?}
    Stock -->|No| Notify[Backorder Notification]
    Stock -->|Yes| Cart[Add to Cart]
    Cart --> Checkout[Checkout Flow]
    Checkout --> Address[Address Entry]
    Address --> Ship[Shipping Method & Fee]
    Ship --> Pay[Payment Processing]
    Pay --> Conf[Order Confirmation]
    Conf --> Status[Shipping Updates]
    Status --> End[Delivery Confirmation]
```

---

## 2. Journey Details

### 1. Selection & Variations
- Products may have variations (Size, Color, Type).
- Inventory is checked real-time at selection.

### 2. Shipping Calculation
- Address entry triggers shipping zone resolution (KSA/BD).
- Carriers and fees are calculated dynamically based on weight and zone.

### 3. Order Status Lifecycle
- `pending_payment` → `paid` → `processing` → `shipped` → `delivered`.
- Notifications sent at each major state change.

---

## 3. Shipping Rules

- **KSA:** SMSA/Aramex. Local VAT (15%).
- **Bangladesh:** Local Courier/Pathao. Local VAT (5%).
- **Cross-Border:** Not supported by default in Stage 1/2.
