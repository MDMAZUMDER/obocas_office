# Stage 7 Test Plan — OBocas.com Digital Gift Store

## Scope

This test plan covers Stage 7: Test Data & DQL Testing for OBocas.com, a premium digital-only gift store targeting Saudi Arabia (KSA) and Bangladesh (BD).

The scope is strictly **digital gifts only**. No physical products, inventory, warehouse, shipping, courier, or physical fulfillment entities appear in any test data, DDL, or documentation.

## Test Files

| File | Purpose |
|------|---------|
| `01-test-users.sql` | Test auth.users (Saudi customer, BD customer, admin) |
| `02-test-localization.sql` | Countries, languages, market_languages, user_preferences |
| `03-test-templates.sql` | Gift categories and digital gift templates |
| `04-test-gift-creation.sql` | Gift instances (published/draft) |
| `05-test-recipient-access.sql` | Gift access logs (token + QR code access) |
| `06-test-orders-payments.sql` | Orders, order items, payment transactions, payment events |
| `07-test-digital-delivery.sql` | Gift delivery schedules |
| `08-test-media.sql` | Gift media assets |
| `09-test-admin.sql` | Admin roles, user-role assignments, activity logs |
| `10-dql-basic-queries.sql` | Basic DQL queries |
| `11-dql-join-queries.sql` | DQL join queries |
| `12-dql-aggregate-queries.sql` | DQL aggregate queries |
| `13-business-reports.sql` | Business reports (revenue by market, popular templates) |
| `14-rls-security-tests.sql` | RLS security tests |
| `15-integrity-tests.sql` | Referential integrity tests |
| `16-performance-tests.sql` | Performance tests |

## Execution Order

Test files must be executed in numerical order (01 through 16) because later files reference data created by earlier files.

## Test Data Rules

- All monetary values use `numeric(12,2)` with currencies SAR (KSA) and BDT (BGD)
- All timestamps use `timestamptz`
- Access slug hashes use SHA-256; raw access tokens are never stored
- Markets: KSA (SAR) and BGD (BDT)
- Languages: ar (RTL), en (LTR), bn (LTR)
- JSONB translations for multilingual content
- Digital-only: no physical fulfillment entities

## Digital-Only Scope Enforcement

Before any test file is committed, it must be reviewed to confirm:
- No references to physical products, inventory, warehouse, shipping, courier, or physical delivery
- No removed tables (`user_addresses`, `gift_responses`, `gift_interactions`)
- No new tables beyond the approved Stage 4/Stage 5 schema
