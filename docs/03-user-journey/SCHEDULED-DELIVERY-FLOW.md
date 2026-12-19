# OBocas.com – Scheduled Delivery Flow

```mermaid
flowchart TD
    Start[User Schedules Gift] --> DB[Save to DB with delivery_at timestamp]
    DB --> Cron[Cron Job checks pending scheduled deliveries]
    Cron --> TimeCheck{Current Time >= delivery_at?}
    TimeCheck -->|No| Wait[Keep Waiting]
    TimeCheck -->|Yes| Trigger[Trigger P5.1 Digital Delivery]
    Trigger --> Success{Delivery Sent?}
    Success -->|Yes| Update[Mark Status: delivered]
    Success -->|No| Retry[Queue Retry (Max 3)]
```

### Time Zone Handling
- **KSA:** Arabia Standard Time (AST, UTC+3)
- **Bangladesh:** Bangladesh Standard Time (BST, UTC+6)
- Cron jobs evaluate timestamps in UTC, normalized against the market time zone.
