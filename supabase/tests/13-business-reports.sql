-- 13-business-reports.sql
-- Revenue Report by Market
SELECT
    market_id,
    currency_code,
    SUM(total_amount) as total_revenue
FROM public.orders
WHERE status = 'paid'
GROUP BY market_id, currency_code;

-- Popular Templates
SELECT
    t.slug,
    COUNT(gi.id) as times_instantiated
FROM public.digital_gift_templates t
JOIN public.gift_instances gi ON t.id = gi.template_id
GROUP BY t.slug
ORDER BY times_instantiated DESC;
