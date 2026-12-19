# Stage 7 Business Reports — OBocas.com Digital Gift Store

## Revenue by Market (13-business-reports.sql)

Aggregates total revenue per market for paid orders:

```sql
SELECT
    market_id,
    currency_code,
    SUM(total_amount) as total_revenue
FROM public.orders
WHERE status = 'paid'
GROUP BY market_id, currency_code;
```

## Popular Templates (13-business-reports.sql)

Ranks templates by how many times they have been instantiated:

```sql
SELECT
    t.slug,
    COUNT(gi.id) as times_instantiated
FROM public.digital_gift_templates t
JOIN public.gift_instances gi ON t.id = gi.template_id
GROUP BY t.slug
ORDER BY times_instantiated DESC;
```

## Digital-Only Scope

Both reports query digital gift and order tables only. No physical fulfillment data is involved.
