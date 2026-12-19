# OBocas.com – Digital Delivery Flow

```mermaid
sequenceDiagram
    participant WH as Webhook (Paid)
    participant EF as Delivery Edge Function
    participant DB as Supabase DB
    participant Notif as Notification Service

    WH->>EF: Trigger Delivery (P5.1)
    EF->>DB: Generate Unique Slug (DS3)
    EF->>Notif: Dispatch Email / WhatsApp (P5.3/P5.4)
    Notif-->>Recipient: Send Secure Link
    EF->>DB: Update Delivery Status (delivered)
```

### Key Principles
- **Separation from Payment:** Digital delivery triggers only *after* verified payment webhook confirmation.
- **Unique Slugs:** High-entropy random identifiers prevent enumeration.
- **Channels:** Email and WhatsApp based on recipient contact details.
