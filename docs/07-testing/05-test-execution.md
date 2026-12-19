# Stage 7 Test Execution Rules — OBocas.com Digital Gift Store

## Execution Order

Test files must be executed in numerical order (01 through 16) because later files reference data created by earlier files:

```
01-test-users.sql
02-test-localization.sql
03-test-templates.sql
04-test-gift-creation.sql
05-test-recipient-access.sql
06-test-orders-payments.sql
07-test-digital-delivery.sql
08-test-media.sql
09-test-admin.sql
10-dql-basic-queries.sql
11-dql-join-queries.sql
12-dql-aggregate-queries.sql
13-business-reports.sql
14-rls-security-tests.sql
15-integrity-tests.sql
16-performance-tests.sql
```

## Idempotency

Seed files (01–09) use `ON CONFLICT` or `WHERE NOT EXISTS` guards so they can be re-run safely without duplicating data.

## Digital-Only Scope Enforcement

Before executing any test file:
- Confirm no references to physical products, inventory, warehouse, shipping, courier, or physical delivery
- Confirm no removed tables (`user_addresses`, `gift_responses`, `gift_interactions`) are referenced
- Confirm no new tables beyond the approved Stage 4/Stage 5 schema

## Environment

Tests run against a local Supabase/PostgreSQL instance using the Stage 6 migration files (0001–0015). No production database changes are permitted.
