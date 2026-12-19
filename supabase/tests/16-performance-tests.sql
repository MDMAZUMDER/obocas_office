-- 16-performance-tests.sql
-- Performance checks using EXPLAIN ANALYZE on key query paths

EXPLAIN ANALYZE
SELECT * FROM public.orders WHERE buyer_id = auth.uid();

EXPLAIN ANALYZE
SELECT gi.id FROM public.gift_instances gi
WHERE auth.uid() = gi.buyer_id;

EXPLAIN ANALYZE
SELECT gi.id, gi.access_slug_hash
FROM public.gift_instances gi
WHERE gi.status = 'published';

EXPLAIN ANALYZE
SELECT pt.id FROM public.payment_transactions pt
WHERE pt.transaction_id = 'txn_saudi_001';

EXPLAIN ANALYZE
SELECT t.slug, COUNT(gi.id)
FROM public.digital_gift_templates t
JOIN public.gift_instances gi ON gi.template_id = t.id
GROUP BY t.slug;

-- Index usage verification
SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
