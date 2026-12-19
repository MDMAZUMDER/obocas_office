# OBocas.com – Mixed Cart Journey

---

## 1. Mixed Cart Logic

A cart can contain both **Digital Gift Instances** and **Physical Products**. This requires dual fulfillment streams within a single order.

```mermaid
flowchart TD
    Cart[Mixed Cart] --> Checkout[Unified Checkout]
    Checkout --> Pay[Single Payment]
    Pay --> Split{Fulfillment Split}
    Split --> Digital[Digital Delivery\nInstant/Scheduled]
    Split --> Physical[Physical Shipping\nWarehouse/Carrier]
    Digital --> DDone[Recipient Accesses Gift]
    Physical --> PDone[Product Delivered]
    DDone & PDone --> Complete[Order Completed]
```

---

## 2. Order Grouping & Management

### Grouping Principle
- The user sees one `Order ID`.
- Internally, line items are flagged by type: `DIGITAL` or `PHYSICAL`.
- Fulfillment status is tracked at the line-item level.

### Fulfillment Workflow
- **Digital Items:** Trigger delivery logic (P5) immediately after payment or at scheduled time.
- **Physical Items:** Notify warehouse/fulfillment center (P7) to begin picking and packing.

### Returns & Refunds
- **Digital Gifts:** Generally non-refundable once accessed/delivered (business policy TBD).
- **Physical Products:** Standard return window based on market regulation.
- Refund system must support partial refunds for individual line items.

---

## 3. Shipping & Delivery Fees
- Shipping fees apply only to physical items.
- Digital delivery is free (unless a premium delivery method like SMS is selected).
- The summary clearly distinguishes "Shipping Fee" from "Order Total".
