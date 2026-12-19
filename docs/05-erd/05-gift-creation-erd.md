# OBocas.com – Gift Creation & Customization ERD

---

## 1. Gift Creation & Customization Diagram

```mermaid
erDiagram
    profiles ||--o{ gift_instances : "creates"
    digital_gift_templates ||--o{ gift_instances : "instantiates"
    gift_instances ||--o{ gift_media_assets : "contains"
    gift_instances ||--|| gift_delivery_schedules : "configured for"

    gift_instances {
        uuid id PK
        uuid template_id FK "digital_gift_templates.id"
        uuid buyer_id FK "profiles.id"
        uuid order_id FK "orders.id (nullable)"
        string status "draft, purchased, published"
        text access_slug UK "Hashed"
        jsonb custom_data "text, layout state"
        timestamp created_at
    }

    gift_media_assets {
        uuid id PK
        uuid gift_instance_id FK "gift_instances.id"
        string asset_type "user_image, audio, video"
        string storage_path
        integer file_size
    }

    gift_delivery_schedules {
        uuid id PK
        uuid gift_instance_id FK "gift_instances.id"
        string delivery_channel "email, whatsapp"
        timestamp scheduled_at
        string status "pending, sent"
    }
```

---

## 2. Relationship Documentation

| Parent Table | Child Table | Relationship | Explanation |
|--------------|-------------|--------------|-------------|
| profiles | gift_instances | 1:N | One buyer can create multiple gift instances. |
| digital_gift_templates | gift_instances | 1:N | One template can be used to create many gifts. |
| gift_instances | gift_media_assets | 1:N | One gift can have multiple uploaded media items. |
| gift_instances | gift_delivery_schedules| 1:1 | Each gift has a specific delivery configuration. |

---

## 3. Design Notes
- **Gift Lifecycle:** `gift_instances.status` tracks the state from `draft` (creation) to `purchased` to `published` (recipient access).
- **Access Control:** `access_slug` provides secure, recipient-level access without requiring an account.
- **Data Integrity:** `gift_delivery_schedules` has a unique constraint on `gift_instance_id` to ensure one delivery schedule per gift.
