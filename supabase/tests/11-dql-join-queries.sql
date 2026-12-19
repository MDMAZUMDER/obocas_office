-- 11-dql-join-queries.sql

-- Orders with buyer profiles
SELECT o.id, o.market_id, o.status, o.total_amount, p.full_name, au.email
FROM public.orders o
JOIN public.profiles p ON p.id = o.buyer_id
JOIN auth.users au ON au.id = p.id
ORDER BY o.created_at DESC;

-- Gift instances with templates and categories
SELECT gi.id, gi.status, gi.access_slug_hash,
       t.slug AS template_slug, c.slug AS category_slug,
       t.name_translations->>'en' AS template_name_en
FROM public.gift_instances gi
JOIN public.digital_gift_templates t ON t.id = gi.template_id
JOIN public.gift_categories c ON c.id = t.category_id
ORDER BY gi.created_at DESC;

-- Order items with gift and template details
SELECT oi.id, oi.unit_price, gi.id AS gift_instance_id,
       t.slug AS template_slug, t.base_price_sar, t.base_price_bdt
FROM public.order_items oi
JOIN public.gift_instances gi ON gi.id = oi.gift_instance_id
JOIN public.digital_gift_templates t ON t.id = gi.template_id
ORDER BY oi.created_at DESC NULLS LAST;

-- Payment transactions with orders
SELECT pt.transaction_id, pt.status, pt.gateway_name,
       o.market_id, o.total_amount, pe.event_type
FROM public.payment_transactions pt
JOIN public.orders o ON o.id = pt.order_id
LEFT JOIN public.payment_events pe ON pe.transaction_id = pt.id
ORDER BY pt.created_at DESC NULLS LAST;

-- Delivery schedules with gift instance and buyer
SELECT gds.id, gds.delivery_channel, gds.scheduled_at, gds.status,
       gi.id AS gift_instance_id, gi.status AS gift_status
FROM public.gift_delivery_schedules gds
JOIN public.gift_instances gi ON gi.id = gds.gift_instance_id
ORDER BY gds.scheduled_at;
