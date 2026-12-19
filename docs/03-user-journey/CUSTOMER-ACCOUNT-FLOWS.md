# OBocas.com – Customer Account & Admin Journeys

---

## 1. Customer Account Management

### Account Dashboard Structure
- **Profile:** Basic information, phone verification, language/market preferences.
- **Order History:** Complete log of physical and digital orders.
- **My Digital Gifts:** List of created, sent, and scheduled digital gifts. Includes options to resend notification, edit schedule (if pending), or revoke link.
- **Saved Drafts:** Unfinished digital gift personalizations.
- **Address Book:** Stored physical delivery addresses.

---

## 2. Admin User Journeys

```mermaid
flowchart TD
    Admin[Admin Login] --> Auth{MFA & Role Check}
    Auth -->|Pass| Dash[Admin Dashboard]
    Auth -->|Fail| Deny[Access Denied]
    Dash --> Modules{Select Module}
    Modules --> Catalog[Catalog & Template Mgmt]
    Modules --> Orders[Order & Refund Mgmt]
    Modules --> Gifts[Digital Gift Audit & Revoke]
    Modules --> Marketing[Coupons & Content]
    Modules --> Reports[Financial & Market Reports]
```

---

## 3. Admin Permission Scope

- **Market Scope:** Admins can be limited to managing a single market (KSA or BD).
- **Super Admin:** Global rights override market limitations.
- **Audit Logging:** Every admin action (create, edit, delete, refund) is logged to `DS7: Audit Logs`.
