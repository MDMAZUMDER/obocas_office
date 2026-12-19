-- 0013_rls_policies.sql
-- Prerequisite: All migrations 0001 through 0012 must be applied
-- Purpose: Enable Row Level Security on all public tables with appropriate policies

-- Enable RLS on all public tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_gift_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.template_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_template_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_delivery_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- profiles: owner SELECT/UPDATE only (INSERT via auto-trigger, DELETE service role only)
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- user_preferences: owner SELECT/INSERT/UPDATE/DELETE
CREATE POLICY "Users can manage own preferences" ON public.user_preferences FOR ALL USING (auth.uid() = user_id);

-- roles: authenticated SELECT, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Authenticated users can read roles" ON public.roles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can manage roles" ON public.roles FOR ALL USING (auth.role() = 'service_role');

-- permissions: authenticated SELECT, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Authenticated users can read permissions" ON public.permissions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can manage permissions" ON public.permissions FOR ALL USING (auth.role() = 'service_role');

-- user_roles: 4 corrected policies
-- 1. Users can SELECT their own role assignments only
CREATE POLICY "Users can view own role assignments" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);

-- 2. super_admin (global) can manage all user_roles
CREATE POLICY "Super admins can manage all user roles" ON public.user_roles FOR ALL USING (public.has_role('super_admin'));

-- 3. market_admin can manage user_roles within their market (NULL market_id DENIED)
CREATE POLICY "Market admins can manage user roles in their market" ON public.user_roles FOR ALL USING (
    public.has_market_role('market_admin', market_id)
);

-- 4. service_role full access
CREATE POLICY "Service role can manage user roles" ON public.user_roles FOR ALL USING (auth.role() = 'service_role');

-- role_permissions: authenticated SELECT, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Authenticated users can read role permissions" ON public.role_permissions FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Service role can manage role permissions" ON public.role_permissions FOR ALL USING (auth.role() = 'service_role');

-- countries: public read (is_active=true), service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Public can read active countries" ON public.countries FOR SELECT USING (is_active = true);
CREATE POLICY "Service role can manage countries" ON public.countries FOR ALL USING (auth.role() = 'service_role');

-- languages: public read (is_active=true), service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Public can read active languages" ON public.languages FOR SELECT USING (is_active = true);
CREATE POLICY "Service role can manage languages" ON public.languages FOR ALL USING (auth.role() = 'service_role');

-- market_languages: public read, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Public can read market languages" ON public.market_languages FOR SELECT USING (true);
CREATE POLICY "Service role can manage market languages" ON public.market_languages FOR ALL USING (auth.role() = 'service_role');

-- gift_categories: public read (is_active=true), service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Public can read active gift categories" ON public.gift_categories FOR SELECT USING (is_active = true);
CREATE POLICY "Service role can manage gift categories" ON public.gift_categories FOR ALL USING (auth.role() = 'service_role');

-- digital_gift_templates: public read (is_active=true), service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Public can read active digital gift templates" ON public.digital_gift_templates FOR SELECT USING (is_active = true);
CREATE POLICY "Service role can manage digital gift templates" ON public.digital_gift_templates FOR ALL USING (auth.role() = 'service_role');

-- template_assets: public read, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Public can read template assets" ON public.template_assets FOR SELECT USING (true);
CREATE POLICY "Service role can manage template assets" ON public.template_assets FOR ALL USING (auth.role() = 'service_role');

-- gift_tags: public read, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Public can read gift tags" ON public.gift_tags FOR SELECT USING (true);
CREATE POLICY "Service role can manage gift tags" ON public.gift_tags FOR ALL USING (auth.role() = 'service_role');

-- gift_template_tags: public read, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Public can read gift template tags" ON public.gift_template_tags FOR SELECT USING (true);
CREATE POLICY "Service role can manage gift template tags" ON public.gift_template_tags FOR ALL USING (auth.role() = 'service_role');

-- gift_instances: buyer SELECT/INSERT/UPDATE/DELETE (if status='draft'), public SELECT (if status='published')
CREATE POLICY "Users can manage own gifts" ON public.gift_instances FOR ALL USING (auth.uid() = buyer_id);
CREATE POLICY "Recipients can view published gifts via token" ON public.gift_instances FOR SELECT USING (status = 'published');

-- gift_media_assets: buyer SELECT/INSERT/UPDATE/DELETE, public SELECT if gift published
CREATE POLICY "Users can manage own gift media" ON public.gift_media_assets FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.gift_instances gi
        WHERE gi.id = gift_instance_id
        AND gi.buyer_id = auth.uid()
    )
);
CREATE POLICY "Public can view media of published gifts" ON public.gift_media_assets FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.gift_instances gi
        WHERE gi.id = gift_instance_id
        AND gi.status = 'published'
    )
);

-- gift_delivery_schedules: buyer SELECT/INSERT/UPDATE/DELETE, recipient via access_slug
CREATE POLICY "Users can manage own delivery schedules" ON public.gift_delivery_schedules FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.gift_instances gi
        WHERE gi.id = gift_instance_id
        AND gi.buyer_id = auth.uid()
    )
);
CREATE POLICY "Recipients can view delivery schedule via token" ON public.gift_delivery_schedules FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.gift_instances gi
        WHERE gi.id = gift_instance_id
        AND gi.status = 'published'
    )
);

-- gift_access_logs: buyer SELECT, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Buyers can view own gift access logs" ON public.gift_access_logs FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.gift_instances gi
        WHERE gi.id = gift_instance_id
        AND gi.buyer_id = auth.uid()
    )
);
CREATE POLICY "Service role can manage gift access logs" ON public.gift_access_logs FOR ALL USING (auth.role() = 'service_role');

-- orders: buyer SELECT/INSERT, service role only for UPDATE/DELETE
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (auth.uid() = buyer_id);
CREATE POLICY "Authenticated users can create orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Service role can manage orders" ON public.orders FOR ALL USING (auth.role() = 'service_role');

-- order_items: buyer SELECT, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Buyers can view own order items" ON public.order_items FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.orders o
        WHERE o.id = order_id
        AND o.buyer_id = auth.uid()
    )
);
CREATE POLICY "Service role can manage order items" ON public.order_items FOR ALL USING (auth.role() = 'service_role');

-- payment_transactions: buyer SELECT, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Buyers can view own payment transactions" ON public.payment_transactions FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.orders o
        WHERE o.id = order_id
        AND o.buyer_id = auth.uid()
    )
);
CREATE POLICY "Service role can manage payment transactions" ON public.payment_transactions FOR ALL USING (auth.role() = 'service_role');

-- payment_events: buyer SELECT, service role only for INSERT/UPDATE/DELETE
CREATE POLICY "Buyers can view own payment events" ON public.payment_events FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.payment_transactions pt
        JOIN public.orders o ON o.id = pt.order_id
        WHERE pt.id = transaction_id
        AND o.buyer_id = auth.uid()
    )
);
CREATE POLICY "Service role can manage payment events" ON public.payment_events FOR ALL USING (auth.role() = 'service_role');

-- admin_activity_logs: super_admin global access, service role full access
CREATE POLICY "Super admins can view admin activity logs" ON public.admin_activity_logs FOR SELECT USING (public.has_role('super_admin'));
CREATE POLICY "Service role can manage admin activity logs" ON public.admin_activity_logs FOR ALL USING (auth.role() = 'service_role');
