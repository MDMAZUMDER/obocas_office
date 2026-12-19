# OBocas.com – Delivery, Media, Admin ERDs

---

## 1. Digital Delivery Diagram

```mermaid
erDiagram
    gift_instances ||--|| gift_delivery_schedules : "scheduled for"
    
    gift_delivery_schedules {
        uuid id PK
        uuid gift_instance_id FK "gift_instances.id"
        string delivery_channel "email, whatsapp"
        timestamp scheduled_at
        string status "pending, sent"
    }
```

---

## 2. Media Management Diagram

```mermaid
erDiagram
    gift_instances ||--o{ gift_media_assets : "owns"

    gift_media_assets {
        uuid id PK
        uuid gift_instance_id FK "gift_instances.id"
        string storage_path
    }
```

---

## 3. Admin & System Diagram

```mermaid
erDiagram
    admin_activity_logs {
        uuid id PK
        uuid actor_id FK "profiles.id"
        string action_type
        jsonb details
        timestamp created_at
    }
```

---

## 4. Relationship Documentation

| Parent Table | Child Table | Relationship | Explanation |
|--------------|-------------|--------------|-------------|
| gift_instances | gift_delivery_schedules | 1:1 | Each gift instance has one delivery schedule. |
| gift_instances | gift_media_assets | 1:N | Each gift instance owns multiple uploaded media assets. |
| profiles | admin_activity_logs | 1:N | Admins generate activity logs for audit purposes. |
