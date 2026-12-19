# Stage 7 Validation Checklist — OBocas.com Digital Gift Store

## Test Data Validation

- [ ] Test auth.users inserted for Saudi customer, BD customer, and admin
- [ ] Profiles created via trigger after auth.users insertion
- [ ] Countries (KSA, BGD) seeded with correct currencies (SAR, BDT)
- [ ] Languages (ar, en, bn) seeded with correct text direction
- [ ] Market-languages mappings correct (default languages per market)
- [ ] Gift categories (birthdays, anniversaries) seeded
- [ ] Digital gift templates (birthday-card-01, anniversary-card-01) seeded
- [ ] Gift instances created with correct statuses (published, draft)
- [ ] Access slug hashes are SHA-256 hashes, not raw tokens
- [ ] Orders created with correct markets, statuses, and totals
- [ ] Payment transactions and events created
- [ ] Gift delivery schedules created (email, whatsapp channels)
- [ ] Gift media assets created
- [ ] Admin role assigned to admin@obocas.com
- [ ] Admin activity logs created

## DQL Validation

- [ ] Basic queries return expected rows
- [ ] Join queries resolve foreign keys correctly
- [ ] Aggregate queries return correct counts and sums
- [ ] Business reports produce correct revenue and popularity rankings

## Security Validation

- [ ] RLS policies enforced on profiles, gift_instances, orders
- [ ] Buyers cannot read other buyers' orders or gifts
- [ ] Published gifts are publicly readable (recipient token access)
- [ ] Access slug hashes stored, never raw tokens

## Integrity Validation

- [ ] No orphan order items or gift instances
- [ ] No duplicate transaction_id values
- [ ] Unique access slug hashes
- [ ] Non-negative monetary values
- [ ] Unique delivery schedule per gift instance

## Digital-Only Scope Validation

- [ ] No physical products in any test data
- [ ] No inventory, warehouse, shipping, courier, or physical fulfillment entities
- [ ] No removed tables (user_addresses, gift_responses, gift_interactions)
- [ ] No new tables beyond approved Stage 4/Stage 5 schema
