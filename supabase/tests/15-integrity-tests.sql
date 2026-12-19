-- 15-integrity-tests.sql
-- Referential integrity and constraint checks

-- No orphan order items (every order_item references a valid order)
SELECT oi.id AS orphan_order_item_id
FROM public.order_items oi
LEFT JOIN public.orders o ON o.id = oi.order_id
WHERE o.id IS NULL;

-- No orphan gift instances (every gift references a valid template)
SELECT gi.id AS orphan_gift_instance_id
FROM public.gift_instances gi
LEFT JOIN public.digital_gift_templates t ON t.id = gi.template_id
WHERE t.id IS NULL;

-- No duplicate transaction_id values
SELECT transaction_id, COUNT(*) AS dup_count
FROM public.payment_transactions
GROUP BY transaction_id
HAVING COUNT(*) > 1;

-- Access slug hashes are unique and non-null
SELECT access_slug_hash, COUNT(*)
FROM public.gift_instances
GROUP BY access_slug_hash
HAVING COUNT(*) > 1 OR access_slug_hash IS NULL;

-- Monetary values are non-negative
SELECT id FROM public.orders WHERE total_amount < 0;
SELECT id FROM public.order_items WHERE unit_price < 0;
SELECT id FROM public.digital_gift_templates WHERE base_price_sar < 0 OR base_price_bdt < 0;

-- Gift delivery schedules are unique per gift instance
SELECT gift_instance_id, COUNT(*)
FROM public.gift_delivery_schedules
GROUP BY gift_instance_id
HAVING COUNT(*) > 1;
