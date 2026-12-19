-- 12-dql-aggregate-queries.sql

-- Revenue by market
SELECT market_id, COUNT(*) AS order_count, SUM(total_amount) AS total_revenue
FROM public.orders
GROUP BY market_id
ORDER BY total_revenue DESC;

-- Gift instances by status
SELECT status, COUNT(*) AS gift_count
FROM public.gift_instances
GROUP BY status
ORDER BY gift_count DESC;

-- Templates instantiated count by category
SELECT c.slug AS category_slug,
       COUNT(DISTINCT t.id) AS template_count,
       COUNT(gi.id) AS total_instances
FROM public.gift_categories c
LEFT JOIN public.digital_gift_templates t ON t.category_id = c.id AND t.is_active = true
LEFT JOIN public.gift_instances gi ON gi.template_id = t.id
GROUP BY c.slug
ORDER BY total_instances DESC NULLS LAST;

-- Payment events by type
SELECT event_type, COUNT(*) AS event_count
FROM public.payment_events
GROUP BY event_type
ORDER BY event_count DESC;

-- Delivery schedule status counts
SELECT delivery_channel, status, COUNT(*) AS schedule_count
FROM public.gift_delivery_schedules
GROUP BY delivery_channel, status
ORDER BY schedule_count DESC;
