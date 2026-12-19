-- 04-test-gift-creation.sql
-- Gift instances for test customers referencing templates

WITH saudi_profile AS (
    SELECT p.id AS buyer_id
    FROM public.profiles p JOIN auth.users au ON au.id = p.id
    WHERE au.email = 'saudi.customer@example.com' LIMIT 1
),
bangladesh_profile AS (
    SELECT p.id AS buyer_id
    FROM public.profiles p JOIN auth.users au ON au.id = p.id
    WHERE au.email = 'bangladesh.customer@example.com' LIMIT 1
),
birthday_template AS (
    SELECT id AS template_id
    FROM public.digital_gift_templates WHERE slug = 'birthday-card-01' LIMIT 1
),
anniversary_category AS (
    SELECT id AS category_id FROM public.gift_categories WHERE slug = 'anniversaries' LIMIT 1
)
INSERT INTO public.gift_instances (template_id, buyer_id, order_id, status, access_slug_hash, custom_data)
SELECT bt.template_id, sp.buyer_id, NULL, 'published',
       encode(digest('gift-slug-001', 'sha256'), 'hex'),
       '{"message": "Happy Birthday!", "theme": "red"}'
FROM birthday_template bt, saudi_profile sp;

INSERT INTO public.gift_instances (template_id, buyer_id, order_id, status, access_slug_hash, custom_data)
SELECT bt.template_id, bp.buyer_id, NULL, 'draft',
       encode(digest('gift-slug-002', 'sha256'), 'hex'),
       '{"message": "Celebrate!", "theme": "blue"}'
FROM birthday_template bt, bangladesh_profile bp;

-- An anniversary template variant (draft)
INSERT INTO public.digital_gift_templates (category_id, slug, name_translations, description_translations,
    template_type, base_price_sar, base_price_bdt, layout_config, is_customizable, is_active)
SELECT ac.category_id, 'anniversary-card-01',
       '{"ar": "بطاقة ذكرى سنوية", "en": "Anniversary Card", "bn": "বার্ষিকী কার্ড"}',
       '{"en": "An anniversary card for couples"}', 'card', 65.00, 2000.00, '{}', true, true
FROM anniversary_category ac
WHERE NOT EXISTS (SELECT 1 FROM public.digital_gift_templates WHERE slug = 'anniversary-card-01');

WITH bd_profile AS (
    SELECT p.id AS buyer_id FROM public.profiles p JOIN auth.users au ON au.id = p.id
    WHERE au.email = 'bangladesh.customer@example.com' LIMIT 1
),
anniv_template AS (
    SELECT id AS template_id FROM public.digital_gift_templates WHERE slug = 'anniversary-card-01' LIMIT 1
)
INSERT INTO public.gift_instances (template_id, buyer_id, order_id, status, access_slug_hash, custom_data)
SELECT at.template_id, bd_profile.buyer_id, NULL, 'draft',
       encode(digest('gift-slug-003', 'sha256'), 'hex'),
       '{"message": "Happy Anniversary!", "theme": "gold"}'
FROM anniv_template at;
