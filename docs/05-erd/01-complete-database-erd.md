# OBocas.com – Complete Database ERD

---

## 1. Comprehensive System Architecture ERD

```mermaid
erDiagram
    auth_users ||--|| profiles : "has"
    profiles ||--|| user_preferences : "defines"
    profiles ||--o{ user_roles : "assigned"
    roles ||--o{ user_roles : "granted"
    roles ||--o{ role_permissions : "has"
    permissions ||--o{ role_permissions : "included in"

    countries ||--o{ market_languages : "supports"
    languages ||--o{ market_languages : "active in"
    countries ||--o{ profiles : "market pref"
    languages ||--o{ profiles : "language pref"

    gift_categories ||--o{ digital_gift_templates : "categorizes"
    digital_gift_templates ||--o{ template_assets : "uses"
    digital_gift_templates ||--o{ gift_template_tags : "tagged"
    gift_tags ||--o{ gift_template_tags : "applies"

    profiles ||--o{ gift_instances : "creates"
    digital_gift_templates ||--o{ gift_instances : "instantiates"
    gift_instances ||--o{ gift_media_assets : "has media"
    gift_instances ||--|| gift_delivery_schedules : "scheduled"
    gift_instances ||--o{ gift_access_logs : "accessed"

    profiles ||--o{ orders : "places"
    countries ||--o{ orders : "market"
    orders ||--o{ order_items : "contains"
    order_items ||--|| gift_instances : "links"
    orders ||--o{ payment_transactions : "paid"
    payment_transactions ||--o{ payment_events : "logged"
```

---

## 2. Summary of Entities & Modules
1. **User & Auth Module:** `auth.users`, `profiles`, `user_preferences`, `roles`, `permissions`, `user_roles`, `role_permissions`.
2. **Market & Localization Module:** `countries`, `languages`, `market_languages`.
3. **Gift Template Module:** `gift_categories`, `digital_gift_templates`, `template_assets`, `gift_tags`, `gift_template_tags`.
4. **Gift Creation & Customization Module:** `gift_instances`, `gift_media_assets`, `gift_delivery_schedules`.
5. **Recipient & Access Module:** `gift_access_logs` (access token hashed inside `gift_instances`).
6. **Order & Payment Module:** `orders`, `order_items`, `payment_transactions`, `payment_events`.
7. **System & Admin Module:** `admin_activity_logs`.
