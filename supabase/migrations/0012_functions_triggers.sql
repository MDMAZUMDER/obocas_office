-- Migration 0012: Functions and Triggers
-- Description: Defines database functions and triggers for automatic timestamp updates,
-- user profile creation on signup, and RBAC authorization checks.

-- Function: update_updated_at_column()
-- Purpose: Automatically updates the 'updated_at' timestamp column to the current time
-- whenever a row is updated.
-- Usage: Attach as a BEFORE UPDATE trigger on tables with an 'updated_at' column.
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

-- Add updated_at column to gift_instances (owner approved)
ALTER TABLE public.gift_instances
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now() NOT NULL;

-- Add updated_at column to digital_gift_templates (owner approved)
ALTER TABLE public.digital_gift_templates
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now() NOT NULL;

-- Add updated_at column to gift_categories (owner approved)
ALTER TABLE public.gift_categories
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now() NOT NULL;

-- Add updated_at column to gift_media_assets (owner approved)
ALTER TABLE public.gift_media_assets
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now() NOT NULL;

-- Add updated_at column to gift_delivery_schedules (owner approved)
ALTER TABLE public.gift_delivery_schedules
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now() NOT NULL;

-- Add updated_at column to orders (owner approved)
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now() NOT NULL;

-- Add updated_at column to payment_transactions (owner approved)
ALTER TABLE public.payment_transactions
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now() NOT NULL;

-- Add updated_at column to template_assets (owner approved)
ALTER TABLE public.template_assets
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now() NOT NULL;

-- Add updated_at column to profiles (owner approved)
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now() NOT NULL;

-- updated_at trigger on profiles table (owner approved)
CREATE TRIGGER trigger_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- updated_at trigger on digital_gift_templates table (owner approved)
CREATE TRIGGER trigger_digital_gift_templates_updated_at
    BEFORE UPDATE ON public.digital_gift_templates
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- updated_at trigger on gift_categories table (owner approved)
CREATE TRIGGER trigger_gift_categories_updated_at
    BEFORE UPDATE ON public.gift_categories
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- updated_at trigger on gift_instances table (owner approved)
CREATE TRIGGER trigger_gift_instances_updated_at
    BEFORE UPDATE ON public.gift_instances
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- updated_at trigger on gift_media_assets table (owner approved)
CREATE TRIGGER trigger_gift_media_assets_updated_at
    BEFORE UPDATE ON public.gift_media_assets
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- updated_at trigger on gift_delivery_schedules table (owner approved)
CREATE TRIGGER trigger_gift_delivery_schedules_updated_at
    BEFORE UPDATE ON public.gift_delivery_schedules
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- updated_at trigger on orders table (owner approved)
CREATE TRIGGER trigger_orders_updated_at
    BEFORE UPDATE ON public.orders
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- updated_at trigger on payment_transactions table (owner approved)
CREATE TRIGGER trigger_payment_transactions_updated_at
    BEFORE UPDATE ON public.payment_transactions
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- updated_at trigger on template_assets table (owner approved)
CREATE TRIGGER trigger_template_assets_updated_at
    BEFORE UPDATE ON public.template_assets
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function: has_role()
-- Purpose: Check if the current authenticated user has a specific global role (super_admin).
-- Security: SECURITY DEFINER with explicit search_path; EXECUTE granted only to authenticated.
-- Returns: true if user has the role globally, false otherwise.
CREATE OR REPLACE FUNCTION public.has_role(p_role_name text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_result boolean := false;
BEGIN
    IF v_user_id IS NULL THEN
        RETURN false;
    END IF;

    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON r.id = ur.role_id
        WHERE ur.user_id = v_user_id
          AND r.name = p_role_name
          AND ur.market_id IS NULL
    ) INTO v_result;

    RETURN v_result;
END;
$$;

-- Function: has_market_role()
-- Purpose: Check if the current authenticated user has a specific role within a specific market.
-- Security: SECURITY DEFINER with explicit search_path; EXECUTE granted only to authenticated.
-- Critical: DENIES access when market_id is NULL for market-scoped roles (market_admin).
--          NULL market_id means "global" -- market_admin must have an explicit market.
-- Parameters:
--   p_role_name - Role name to check (e.g., 'market_admin')
--   p_market_id - Market ID to check (countries.id, e.g., 'KSA' or 'BGD')
-- Returns: true if user has the role in that exact market, false otherwise.
CREATE OR REPLACE FUNCTION public.has_market_role(p_role_name text, p_market_id text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid := auth.uid();
    v_result boolean := false;
BEGIN
    IF v_user_id IS NULL THEN
        RETURN false;
    END IF;

    -- DENY: NULL market_id is not valid for market-scoped roles
    IF p_market_id IS NULL THEN
        RETURN false;
    END IF;

    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles ur
        JOIN public.roles r ON r.id = ur.role_id
        WHERE ur.user_id = v_user_id
          AND r.name = p_role_name
          AND ur.market_id = p_market_id
    ) INTO v_result;

    RETURN v_result;
END;
$$;

-- Function: handle_new_user()
-- Purpose: Automatically creates a user profile when a new user signs up via Supabase Auth.
-- Triggered by: auth.users INSERT
-- Note: This function runs with SECURITY DEFINER to bypass RLS and create the profile.
-- Fixed: profiles table has full_name NOT NULL (no email column). Use metadata full_name,
-- email username fallback, or 'User' as final fallback.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_full_name text;
BEGIN
    -- Extract full_name from raw_user_meta_data with fallbacks
    v_full_name := COALESCE(
        NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
        NULLIF(trim(NEW.raw_user_meta_data->>'name'), ''),
        split_part(NEW.email, '@', 1),
        'User'
    );

    INSERT INTO public.profiles (id, full_name, created_at)
    VALUES (NEW.id, v_full_name, now())
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

-- Trigger: on_auth_user_created
-- Fires after a new user is created in auth.users
DROP TRIGGER IF EXISTS trigger_profile_auto_creation ON auth.users;
CREATE TRIGGER trigger_profile_auto_creation
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- SECURITY: Function EXECUTE Privilege Grants
-- ============================================================
-- Principle: REVOKE EXECUTE FROM PUBLIC, GRANT EXECUTE TO authenticated only.
-- This prevents anonymous/unauthenticated callers from invoking SECURITY DEFINER functions.

REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_role(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_market_role(text, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_market_role(text, text) TO authenticated;
-- handle_new_user() is invoked by the auth trigger (runs as service_role),
-- but grant to authenticated for explicit allowlist consistency
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO authenticated;