-- 0006_recipient_access_tokens.sql
CREATE TABLE public.gift_access_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    gift_instance_id uuid REFERENCES public.gift_instances(id) ON DELETE CASCADE,
    access_method text NOT NULL,
    ip_address inet,
    user_agent text,
    accessed_at timestamptz DEFAULT now()
);
