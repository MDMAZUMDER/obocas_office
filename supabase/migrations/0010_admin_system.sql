-- 0010_admin_system.sql
CREATE TABLE public.admin_activity_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id uuid REFERENCES public.profiles(id),
    action_type text NOT NULL,
    details jsonb,
    created_at timestamptz DEFAULT now()
);
