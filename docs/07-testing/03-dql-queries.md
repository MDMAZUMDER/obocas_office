# Stage 7 DQL Queries — OBocas.com Digital Gift Store

## Basic Queries (10-dql-basic-queries.sql)

- Active templates: `SELECT id, slug FROM public.digital_gift_templates WHERE is_active = true`
- Published gift instances: `SELECT id, status FROM public.gift_instances WHERE status = 'published' LIMIT 10`
- KSA market: `SELECT * FROM public.countries WHERE currency_code = 'SAR'`
- RTL languages: `SELECT * FROM public.languages WHERE text_direction = 'rtl'`

## Join Queries (11-dql-join-queries.sql)

1. Orders with buyer profiles — joins orders, profiles, auth.users
2. Gift instances with templates and categories — joins gift_instances, digital_gift_templates, gift_categories
3. Order items with gift and template details — joins order_items, gift_instances, digital_gift_templates
4. Payment transactions with orders — joins payment_transactions, orders, payment_events
5. Delivery schedules with gift instance and buyer — joins gift_delivery_schedules, gift_instances

## Aggregate Queries (12-dql-aggregate-queries.sql)

1. Revenue by market — groups orders by market_id, sums total_amount
2. Gift instances by status — counts gifts per status
3. Templates instantiated by category — counts templates and instances per category
4. Payment events by type — counts events per event_type
5. Delivery schedule status counts — counts schedules per channel and status

## Digital-Only Scope

All queries operate on digital gift tables only. No physical fulfillment tables are referenced.
