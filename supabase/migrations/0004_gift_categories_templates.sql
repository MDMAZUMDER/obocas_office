-- 0004_gift_categories_templates.sql
CREATE TABLE public.gift_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text UNIQUE NOT NULL,
    name_translations jsonb NOT NULL,
    icon_url text,
    display_order integer DEFAULT 0,
    is_active boolean DEFAULT true
);

CREATE TABLE public.digital_gift_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id uuid REFERENCES public.gift_categories(id),
    slug text UNIQUE NOT NULL,
    name_translations jsonb NOT NULL,
    description_translations jsonb NOT NULL,
    template_type text NOT NULL,
    base_price_sar numeric(12,2) NOT NULL DEFAULT 0,
    base_price_bdt numeric(12,2) NOT NULL DEFAULT 0,
    layout_config jsonb NOT NULL,
    is_customizable boolean DEFAULT true,
    is_active boolean DEFAULT true
);

CREATE TABLE public.template_assets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id uuid REFERENCES public.digital_gift_templates(id) ON DELETE SET NULL,
    asset_type text NOT NULL,
    file_path text NOT NULL,
    mime_type text NOT NULL,
    metadata jsonb DEFAULT '{}'
);

CREATE TABLE public.gift_tags (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tag_name text UNIQUE NOT NULL
);

CREATE TABLE public.gift_template_tags (
    template_id uuid REFERENCES public.digital_gift_templates(id) ON DELETE CASCADE,
    tag_id uuid REFERENCES public.gift_tags(id) ON DELETE CASCADE,
    PRIMARY KEY (template_id, tag_id)
);
