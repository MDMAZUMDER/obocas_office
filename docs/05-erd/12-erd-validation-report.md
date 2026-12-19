# OBocas.com – ERD Validation Report

---

## 1. Summary of Validation Metrics
- **Total Entities Included:** 20 core tables across 10 modules.
- **Total Relationships Documented:** 25 primary foreign key relationships.
- **Diagrams Generated:** Complete ERD + 9 specialized module diagrams.
- **Physical Scope Compliance:** 100% Digital-only. No physical inventory, warehouses, shipping, or couriers present.

---

## 2. Integrity & Consistency Checks
- **Primary Key Consistency:** All tables use UUIDs or standard ISO codes (for countries/languages) as primary keys.
- **Foreign Key Consistency:** All FK references correctly map to parent PKs (e.g., `gift_instances.template_id` -> `digital_gift_templates.id`).
- **Nullability Rules:** Guest purchases are fully supported via nullable `buyer_id` in `gift_instances` and `orders`.
- **Unique Constraints:** Applied correctly to slugs (`access_slug`, `template.slug`), emails, and gateway transaction IDs.

---

## 3. Circular Dependencies & Conflicts
- **Circular Dependencies:** None detected. The DAG (Directed Acyclic Graph) flows logically from Auth/Localization -> Templates -> Instances -> Orders/Payments.
- **Orphan Prevention:** Cascade deletes configured for dependent child assets (`gift_media_assets`, `gift_delivery_schedules`), while restrict rules protect master records (`digital_gift_templates`, `gift_categories`).

---

## 4. Security & Compliance Validation
- **Token Hashing:** `access_slug` stores high-entropy access tokens as hashes. Raw tokens are never persisted in plaintext.
- **Market Separation:** Multi-currency (`SAR`/`BDT`) and multi-lingual (`AR`/`EN`/`BN`) relationships are fully integrated and isolated.
- **Audit Trails:** `admin_activity_logs` and `payment_events` ensure complete financial and administrative traceability.

---

## 5. Open Questions
1. **Webhook Retry Limit:** Should `payment_transactions` maintain a retry counter column, or rely entirely on `payment_events` history logs? (Currently handled via event logs).
2. **Guest Order Conversion:** When a guest registers an account post-purchase, how should `buyer_id` be safely migrated? (Application-level migration logic planned).
