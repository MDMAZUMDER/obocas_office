-- 02-test-localization.sql
-- Markets and languages seed data (idempotent via ON CONFLICT)

INSERT INTO public.countries (id, name_translations, currency_code, timezone, is_active) VALUES
('KSA', '{"ar": "السعودية", "en": "Saudi Arabia", "bn": "সৌদি আরব"}', 'SAR', 'Asia/Riyadh', true),
('BGD', '{"ar": "بنغلاديش", "en": "Bangladesh", "bn": "বাংলাদেশ"}', 'BDT', 'Asia/Dhaka', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.languages (id, name_native, text_direction, is_active) VALUES
('ar', 'العربية', 'rtl', true),
('en', 'English', 'ltr', true),
('bn', 'বাংলা', 'ltr', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.market_languages (market_id, language_id, is_default) VALUES
('KSA', 'ar', true),
('KSA', 'en', false),
('KSA', 'bn', false),
('BGD', 'bn', true),
('BGD', 'en', false),
('BGD', 'ar', false)
ON CONFLICT (market_id, language_id) DO NOTHING;

-- User preferences for test customers (looked up by email)
INSERT INTO public.user_preferences (user_id, theme, email_notifications, whatsapp_notifications)
SELECT p.id, 'light', true, true
FROM public.profiles p
JOIN auth.users au ON au.id = p.id
WHERE au.email = 'saudi.customer@example.com'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.user_preferences (user_id, theme, email_notifications, whatsapp_notifications)
SELECT p.id, 'dark', true, true
FROM public.profiles p
JOIN auth.users au ON au.id = p.id
WHERE au.email = 'bangladesh.customer@example.com'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.user_preferences (user_id, theme, email_notifications, whatsapp_notifications)
SELECT p.id, 'light', false, true
FROM public.profiles p
JOIN auth.users au ON au.id = p.id
WHERE au.email = 'admin@obocas.com'
ON CONFLICT (user_id) DO NOTHING;
