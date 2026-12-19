# OBocas.com – SQL Migration Plan

---

## 1. Migration Order

The migrations must be applied in the following strict order to satisfy foreign key constraints:

1.  `0001_extensions.sql`: Enable `uuid-ossp` and `pgcrypto`.
2.  `0002_user_auth_schema.sql`: Auth-linked tables (profiles, roles, etc.).
3.  `0003_market_localization.sql`: Countries, languages, currencies.
4.  `0004_gift_categories_templates.sql`: Categories, templates, assets.
5.  `0005_gift_creation.sql`: Instances, media assets, schedules.
6.  `0006_recipient_access_tokens.sql`: Access logs.
7.  `0007_orders_payments.sql`: Orders, order items, transactions.
8.  `0008_digital_delivery.sql`: Delivery schedules.
9.  `0009_media_management.sql`: Media access metadata.
10. `0010_admin_system.sql`: Audit logs.
11. `0011_indexes_constraints.sql`: Performance optimization.
12. `0012_functions_triggers.sql`: Updated_at, secure tokens.
13. `0013_rls_policies.sql`: Row Level Security.
14. `0014_storage_policies.sql`: Storage bucket access.
15. `0015_seed_data.sql`: Initial reference data.

---

## 2. Validation Constraints
- **Digital-only:** No physical inventory or shipping tables.
- **Security:** RLS enabled on all user-data tables; no plaintext secrets.
- **Idempotency:** Seed data uses `ON CONFLICT` clauses.
