# OBocas.com – Table Relationships & ER Logic

---

## 1. Core Entity Relationships

### A. Auth & Profiles
- `auth.users.id` (1) <---> (1) `public.profiles.id`
- *Logic:* Every authenticated user has exactly one application profile.

### B. Templates & Categories
- `gift_categories.id` (1) <--- (N) `digital_gift_templates.category_id`
- *Logic:* Templates must belong to a category for browsing/filtering.

### C. Customization Flow
- `digital_gift_templates.id` (1) <--- (N) `gift_instances.template_id`
- `profiles.id` (1) <--- (N) `gift_instances.buyer_id`
- `gift_instances.id` (1) <--- (N) `gift_media_assets.gift_instance_id`
- *Logic:* One template can spawn many gift instances. Each instance can have multiple media uploads.

### D. Commerce Lifecycle
- `orders.id` (1) <--- (N) `order_items.order_id`
- `gift_instances.id` (1) <---> (1) `order_items.gift_instance_id`
- `orders.id` (1) <--- (N) `payment_transactions.order_id`
- *Logic:* An order contains multiple items. Each item points to exactly one personalized gift instance.

---

## 2. Mermaid ER Diagram (Summary)

```mermaid
erDiagram
    profiles ||--|| auth_users : "references"
    profiles ||--o{ gift_instances : "creates"
    gift_categories ||--o{ digital_gift_templates : "contains"
    digital_gift_templates ||--o{ gift_instances : "template for"
    gift_instances ||--o{ gift_media_assets : "has"
    gift_instances ||--|| gift_delivery_schedules : "scheduled for"
    orders ||--o{ order_items : "contains"
    order_items ||--|| gift_instances : "purchases"
    orders ||--o{ payment_transactions : "processed via"
```

---

## 3. Referential Integrity (FK Constraints)
- **On Delete Restricted:** `digital_gift_templates` cannot be deleted if `gift_instances` exist.
- **On Delete Cascade:** `gift_media_assets` and `gift_delivery_schedules` are deleted if the parent `gift_instance` is removed.
- **On Delete Set Null:** `gift_instances.buyer_id` becomes NULL if a user deletes their account (preserving gift access for recipients).
