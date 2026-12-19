-- 07-test-digital-delivery.sql
-- Gift delivery schedules

WITH saudi_profile AS (
    SELECT p.id AS buyer_id FROM public.profiles p JOIN auth.users au ON au.id = p.id
    WHERE au.email = 'saudi.customer@example.com' LIMIT 1
),
saudi_gift AS (
    SELECT id AS gift_instance_id FROM public.gift_instances
    WHERE buyer_id = (SELECT p.id FROM public.profiles p JOIN auth.users au ON au.id = p.id
                      WHERE au.email = 'saudi.customer@example.com' LIMIT 1)
      AND status = 'published' ORDER BY created_at LIMIT 1
)
INSERT INTO public.gift_delivery_schedules (gift_instance_id, delivery_channel, scheduled_at, status)
SELECT gift_instance_id, 'email', now() + interval '1 day', 'pending'
FROM saudi_gift
WHERE NOT EXISTS (SELECT 1 FROM public.gift_delivery_schedules
                  WHERE gift_instance_id = saudi_gift.gift_instance_id);

WITH bd_profile AS (
    SELECT p.id AS buyer_id FROM public.profiles p JOIN auth.users au ON au.id = p.id
    WHERE au.email = 'bangladesh.customer@example.com' LIMIT 1
),
bd_gift AS (
    SELECT id AS gift_instance_id FROM public.gift_instances
    WHERE buyer_id = (SELECT p.id FROM public.profiles p JOIN auth.users au ON au.id = p.id
                      WHERE au.email = 'bangladesh.customer@example.com' LIMIT 1)
      AND status IN ('draft', 'published') ORDER BY created_at LIMIT 1
)
INSERT INTO public.gift_delivery_schedules (gift_instance_id, delivery_channel, scheduled_at, status)
SELECT gift_instance_id, 'whatsapp', now() + interval '2 days', 'pending'
FROM bd_gift
WHERE NOT EXISTS (SELECT 1 FROM public.gift_delivery_schedules
                  WHERE gift_instance_id = bd_gift.gift_instance_id);
