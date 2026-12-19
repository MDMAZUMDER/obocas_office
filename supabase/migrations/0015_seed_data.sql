-- 0015_seed_data.sql
INSERT INTO public.countries (id, name_translations, currency_code, timezone, is_active) VALUES
('KSA', '{"ar": "السعودية", "en": "Saudi Arabia", "bn": "সৌদি আরব"}', 'SAR', 'Asia/Riyadh', true),
('BGD', '{"ar": "بنغلاديش", "en": "Bangladesh", "bn": "বাংলাদেশ"}', 'BDT', 'Asia/Dhaka', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.languages (id, name_native, text_direction, is_active) VALUES
('ar', 'العربية', 'rtl', true),
('en', 'English', 'ltr', true),
('bn', 'বাংলা', 'ltr', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.roles (role_name, description) VALUES
('super_admin', 'Full system control'),
('market_admin', 'Market scoped admin')
ON CONFLICT (role_name) DO NOTHING;

-- market_languages: KSA-AR/EN/BN, BGD-AR/EN/BN mappings (owner approved)
INSERT INTO public.market_languages (market_id, language_id, is_default) VALUES
('KSA', 'ar', true),
('KSA', 'en', false),
('KSA', 'bn', false),
('BGD', 'bn', true),
('BGD', 'ar', false),
('BGD', 'en', false)
ON CONFLICT (market_id, language_id) DO NOTHING;

-- gift_categories: Category seed (owner approved)
INSERT INTO public.gift_categories (slug, name_translations, icon_url, display_order, is_active) VALUES
('birthday', '{"ar": "عيد ميلاد", "en": "Birthday", "bn": "জন্মদিন"}', '/icons/birthday.svg', 1, true),
('eid', '{"ar": "عيد", "en": "Eid", "bn": "ঈদ"}', '/icons/eid.svg', 2, true),
('wedding', '{"ar": "زفاف", "en": "Wedding", "bn": "বিয়ে"}', '/icons/wedding.svg', 3, true),
('corporate', '{"ar": "شركات", "en": "Corporate", "bn": "কর্পোরেট"}', '/icons/corporate.svg', 4, true),
('congratulations', '{"ar": "تهاني", "en": "Congratulations", "bn": "অভিনন্দন"}', '/icons/congratulations.svg', 5, true)
ON CONFLICT (slug) DO NOTHING;

-- gift_tags: Tag seed (owner approved)
INSERT INTO public.gift_tags (tag_name) VALUES
('personalized'),
('interactive'),
('qr_code'),
('multilingual'),
('digital_delivery'),
('custom_message')
ON CONFLICT (tag_name) DO NOTHING;

-- digital_gift_templates: Template seed (owner approved)
-- Note: category_id FK will reference gift_categories after seed
INSERT INTO public.digital_gift_templates (category_id, slug, name_translations, description_translations, template_type, base_price_sar, base_price_bdt, layout_config, is_customizable, is_active)
SELECT
    gc.id,
    'birthday-classic',
    '{"ar": "عيد ميلاد كلاسيكي", "en": "Classic Birthday", "bn": "ক্লাসিক জন্মদিন"}',
    '{"ar": "قالب عيد ميلاد كلاسيكي مع رسالة مخصصة", "en": "Classic birthday template with personalized message", "bn": "ব্যক্তিগত বার্তার সাথে ক্লাসিক জন্মদিন টেমপ্লেট"}',
    'image_card',
    25.00,
    600.00,
    '{"sections": ["cover", "message", "media"], "theme": "classic"}',
    true,
    true
FROM public.gift_categories gc WHERE gc.slug = 'birthday'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.digital_gift_templates (category_id, slug, name_translations, description_translations, template_type, base_price_sar, base_price_bdt, layout_config, is_customizable, is_active)
SELECT
    gc.id,
    'eid-celebration',
    '{"ar": "احتفال العيد", "en": "Eid Celebration", "bn": "ঈদ উদযাপন"}',
    '{"ar": "قالب احتفال بالعيد مع تحيات تقليدية", "en": "Eid celebration template with traditional greetings", "bn": "ঐতিহ্যবাহী শুভেচ্ছার সাথে ঈদ উদযাপন টেমপ্লেট"}',
    'image_card',
    30.00,
    750.00,
    '{"sections": ["cover", "message", "media"], "theme": "eid"}',
    true,
    true
FROM public.gift_categories gc WHERE gc.slug = 'eid'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.digital_gift_templates (category_id, slug, name_translations, description_translations, template_type, base_price_sar, base_price_bdt, layout_config, is_customizable, is_active)
SELECT
    gc.id,
    'wedding-elegant',
    '{"ar": "زفاف أنيق", "en": "Elegant Wedding", "bn": "সুন্দর বিয়ে"}',
    '{"ar": "قالب زفاف أنيق مع تهاني الزوجين", "en": "Elegant wedding template with couple congratulations", "bn": "নবদম্পতির শুভেচ্ছার সাথে সুন্দর বিয়ে টেমপ্লেট"}',
    'video_card',
    50.00,
    1200.00,
    '{"sections": ["cover", "message", "video", "gallery"], "theme": "elegant"}',
    true,
    true
FROM public.gift_categories gc WHERE gc.slug = 'wedding'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.digital_gift_templates (category_id, slug, name_translations, description_translations, template_type, base_price_sar, base_price_bdt, layout_config, is_customizable, is_active)
SELECT
    gc.id,
    'corporate-appreciation',
    '{"ar": "تقدير الشركات", "en": "Corporate Appreciation", "bn": "কর্পোরেট প্রশংসা"}',
    '{"ar": "قالب تقدير الشركات للموظفين", "en": "Corporate appreciation template for employees", "bn": "কর্মীদের জন্য কর্পোরেট প্রশংসা টেমপ্লেট"}',
    'image_card',
    40.00,
    1000.00,
    '{"sections": ["cover", "message", "logo"], "theme": "professional"}',
    true,
    true
FROM public.gift_categories gc WHERE gc.slug = 'corporate'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.digital_gift_templates (category_id, slug, name_translations, description_translations, template_type, base_price_sar, base_price_bdt, layout_config, is_customizable, is_active)
SELECT
    gc.id,
    'congratulations-general',
    '{"ar": "تهاني عامة", "en": "General Congratulations", "bn": "সাধারণ অভিনন্দন"}',
    '{"ar": "قالب تهاني عامة لأي مناسبة", "en": "General congratulations template for any occasion", "bn": "যেকোনো উপলক্ষ্যে সাধারণ অভিনন্দন টেমপ্লেট"}',
    'image_card',
    20.00,
    500.00,
    '{"sections": ["cover", "message"], "theme": "minimal"}',
    true,
    true
FROM public.gift_categories gc WHERE gc.slug = 'congratulations'
ON CONFLICT (slug) DO NOTHING;

-- user_roles: User role seed (owner approved)
-- Note: Requires existing users in profiles table. Placeholder for when users exist.
-- This seed will be applied when users are created via profile auto-creation trigger.
