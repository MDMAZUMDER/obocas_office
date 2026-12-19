-- 10-dql-basic-queries.sql
SELECT id, slug FROM public.digital_gift_templates WHERE is_active = true;
SELECT id, status FROM public.gift_instances WHERE status = 'published' LIMIT 10;
SELECT * FROM public.countries WHERE currency_code = 'SAR';
SELECT * FROM public.languages WHERE text_direction = 'rtl';
