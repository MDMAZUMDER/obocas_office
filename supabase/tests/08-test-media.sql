-- 08-test-media.sql
-- Gift media assets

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
INSERT INTO public.gift_media_assets (gift_instance_id, asset_type, storage_path, file_size)
SELECT gift_instance_id, 'image', 'gift-media/birthday-card-01/cover.jpg', 245760
FROM saudi_gift
WHERE NOT EXISTS (SELECT 1 FROM public.gift_media_assets
                  WHERE gift_instance_id = saudi_gift.gift_instance_id);

WITH bd_profile AS (
    SELECT p.id AS buyer_id FROM public.profiles p JOIN auth.users au ON au.id = p.id
    WHERE au.email = 'bangladesh.customer@example.com' LIMIT 1
),
bd_gift AS (
    SELECT id AS gift_instance_id FROM public.gift_instances
    WHERE buyer_id = (SELECT p.id FROM public.profiles p JOIN auth.users au ON au.id = p.id
                      WHERE au.email = 'bangladesh.customer@example.com' LIMIT 1)
      AND status = 'draft' ORDER BY created_at LIMIT 1
)
INSERT INTO public.gift_media_assets (gift_instance_id, asset_type, storage_path, file_size)
SELECT gift_instance_id, 'image', 'gift-media/anniversary-card-01/cover.png', 312480
FROM bd_gift
WHERE NOT EXISTS (SELECT 1 FROM public.gift_media_assets
                  WHERE gift_instance_id = bd_gift.gift_instance_id);
