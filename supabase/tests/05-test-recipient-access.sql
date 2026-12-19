-- 05-test-recipient-access.sql
-- Recipient access logs for published gifts (public view via token)

WITH published_gift AS (
    SELECT id AS gift_instance_id FROM public.gift_instances
    WHERE status = 'published' ORDER BY created_at LIMIT 1
)
INSERT INTO public.gift_access_logs (gift_instance_id, access_method, ip_address, user_agent)
SELECT gift_instance_id, 'token_link', '192.0.2.10', 'Mozilla/5.0'
FROM published_gift;

INSERT INTO public.gift_access_logs (gift_instance_id, access_method, ip_address, user_agent)
SELECT gift_instance_id, 'qr_code', '203.0.113.45', 'Mozilla/5.0 Mobile'
FROM public.gift_instances
WHERE status = 'published'
ORDER BY created_at LIMIT 1;
