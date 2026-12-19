-- 0005_gift_creation.sql
CREATE TABLE public.gift_instances (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id uuid REFERENCES public.digital_gift_templates(id) NOT NULL,
    buyer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    order_id uuid, -- Reference created later
    status text DEFAULT 'draft',
    access_slug_hash text UNIQUE NOT NULL, -- Hashed slug
    custom_data jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

CREATE TABLE public.gift_media_assets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    gift_instance_id uuid REFERENCES public.gift_instances(id) ON DELETE CASCADE NOT NULL,
    asset_type text NOT NULL,
    storage_path text NOT NULL,
    file_size bigint
);

CREATE TABLE public.gift_delivery_schedules (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    gift_instance_id uuid REFERENCES public.gift_instances(id) UNIQUE ON DELETE CASCADE NOT NULL,
    delivery_channel text NOT NULL,
    scheduled_at timestamptz NOT NULL,
    status text DEFAULT 'pending'
);
