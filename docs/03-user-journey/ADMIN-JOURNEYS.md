# OBocas.com – Admin Journeys

---

## 1. Comprehensive Admin Workflows

```mermaid
flowchart TD
    Login[Admin Login] --> MFA{MFA Verification}
    MFA -->|Pass| RBAC{Check Role Scope}
    RBAC -->|Super Admin| GlobalDash[Global Management]
    RBAC -->|Market Admin| MarketDash[Market Dashboard]
    
    MarketDash --> Catalog[Catalog Management]
    MarketDash --> Orders[Order Processing]
    MarketDash --> Delivery[Delivery Monitoring]
    
    GlobalDash --> MarketDash
    GlobalDash --> Admins[Admin Management]
    GlobalDash --> Config[System Settings]
```

---

## 2. Admin Modules Detailed

### A. Digital Gift Template Management
1. **Create Template:** Upload visual layout schema, define placeholders.
2. **Configure Fields:** Add text constraints, image slots, sound parameters.
3. **Publishing:** Set active status per market.

### B. Order & Fulfillment Operations
1. **Order Review:** Inspect transaction details, payment provider responses.
2. **Fulfillment Update:** Manual override for physical shipment tracking IDs.
3. **Refund Processing:** Issue full/partial refunds via Payment Gateway APIs.

### C. Compliance & Safety
1. **Revoke Gift:** Disable compromise/fraudulent gift links immediately.
2. **Audit Trails:** View historical logs of all staff actions.
