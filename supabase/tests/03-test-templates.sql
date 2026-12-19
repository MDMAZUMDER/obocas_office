-- 03-test-templates.sql
INSERT INTO public.gift_categories (slug, name_translations) VALUES
('birthdays', '{"ar": "أعياد الميلاد", "en": "Birthdays", "bn": "জন্মদিন"}'),
('anniversaries', '{"ar": "الذكرى السنوية", "en": "Anniversaries", "bn": "বার্ষিকী"}');

INSERT INTO public.digital_gift_templates (slug, name_translations, description_translations, template_type, base_price_sar, base_price_bdt, layout_config) VALUES
('birthday-card-01', '{"ar": "بطاقة عيد ميلاد", "en": "Birthday Card", "bn": "জন্মদিনের কার্ড"}', '{"en": "A beautiful birthday card"}', 'card', 50.00, 1500.00, '{}');
