# OBocas.com – Gift Recipient & Access ERD

---

## 1. Recipient & Access Diagram

```mermaid
erDiagram
    gift_instances ||--o{ gift_access_logs : "tracked via"
    
    gift_instances {
        uuid id PK
        text access_slug UK "Hashed for security"
    }
    
    gift_access_logs {
        uuid id PK
        uuid gift_instance_id FK "gift_instances.id"
        text access_method "private_link, qr_code"
        inet ip_address
        text user_agent
        timestamp accessed_at
    }
```

---

## 2. Relationship Documentation

| Parent Table | Child Table | Relationship | Explanation |
|--------------|-------------|--------------|-------------|
| gift_instances | gift_access_logs | 1:N | Each gift tracks its access attempts for security/analytics. |

---

## 3. Design Notes
- **Secure Tokenization:** The `access_slug` in `gift_instances` is a high-entropy string stored as a hash (to be implemented in the application layer).
- **No Separate QR Table:** As requested, QR codes are treated as a visual representation of the `access_slug` URL and do not require a database table.
- **Access Logs:** These provide auditability for who opened a gift, from where, and using what method (link vs QR scan).
