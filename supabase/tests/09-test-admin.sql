-- 09-test-admin.sql
-- Admin roles, user-role assignments, and admin activity logs

INSERT INTO public.user_roles (user_id, role_id, market_id)
SELECT p.id, r.id, NULL
FROM public.profiles p
JOIN auth.users au ON au.id = p.id
JOIN public.roles r ON r.role_name = 'super_admin'
WHERE au.email = 'admin@obocas.com'
  AND NOT EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = p.id AND ur.role_id = r.id);

INSERT INTO public.admin_activity_logs (actor_id, action_type, details)
SELECT p.id, 'gift_published', '{"template": "birthday-card-01", "market": "KSA"}'
FROM public.profiles p
JOIN auth.users au ON au.id = p.id
WHERE au.email = 'admin@obocas.com'
ORDER BY p.created_at DESC
LIMIT 1;
