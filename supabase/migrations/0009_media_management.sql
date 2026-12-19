-- 0009_media_management.sql
-- Media Management Migration
-- Prerequisite: 0005_gift_creation.sql (gift_media_assets table must exist)
-- Purpose: Add missing columns to gift_media_assets table and media-related indexes

-- Add original_filename column for buyer's original file name (PII - owner approved)
ALTER TABLE public.gift_media_assets
ADD COLUMN IF NOT EXISTS original_filename text NULL;

-- Add metadata column for asset dimensions, duration, etc.
ALTER TABLE public.gift_media_assets
ADD COLUMN IF NOT EXISTS metadata jsonb DEFAULT '{}' NOT NULL;

-- Add created_at column for audit trail
ALTER TABLE public.gift_media_assets
ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now() NOT NULL;

-- CHECK constraint on asset_type (owner approved)
ALTER TABLE public.gift_media_assets
ADD CONSTRAINT chk_gift_media_assets_asset_type
CHECK (asset_type IN ('user_image', 'user_audio', 'user_video', 'recorded_message'));

-- Add indexes for media asset queries
CREATE INDEX IF NOT EXISTS idx_gift_media_assets_gift_instance_id
    ON public.gift_media_assets(gift_instance_id);

CREATE INDEX IF NOT EXISTS idx_gift_media_assets_storage_path
    ON public.gift_media_assets(storage_path);

CREATE INDEX IF NOT EXISTS idx_gift_media_assets_asset_type
    ON public.gift_media_assets(asset_type);

CREATE INDEX IF NOT EXISTS idx_gift_media_assets_created_at
    ON public.gift_media_assets(created_at);

-- Migration 0011_indexes_constraints.sql will add additional indexes
-- Migration 0012_functions_triggers.sql will handle updated_at triggers
-- Migration 0014_storage_policies.sql will handle storage buckets and policies