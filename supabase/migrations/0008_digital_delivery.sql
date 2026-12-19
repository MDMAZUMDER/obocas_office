-- 0008_digital_delivery.sql
-- Digital Delivery Migration
-- Prerequisite: 0005_gift_creation.sql (gift_delivery_schedules table must exist)
-- Purpose: Add missing columns to gift_delivery_schedules table and delivery-related indexes

-- Add recipient_email column for delivery (PII - owner approved)
ALTER TABLE public.gift_delivery_schedules
ADD COLUMN IF NOT EXISTS recipient_email text NULL;

-- Add recipient_phone column for delivery (PII - owner approved)
ALTER TABLE public.gift_delivery_schedules
ADD COLUMN IF NOT EXISTS recipient_phone text NULL;

-- Add sent_at column to track actual delivery timestamp
ALTER TABLE public.gift_delivery_schedules
ADD COLUMN IF NOT EXISTS sent_at timestamptz NULL;

-- Add created_at column for audit trail
ALTER TABLE public.gift_delivery_schedules
ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now() NOT NULL;

-- CHECK constraint on delivery_channel (owner approved)
ALTER TABLE public.gift_delivery_schedules
ADD CONSTRAINT chk_gift_delivery_schedules_delivery_channel
CHECK (delivery_channel IN ('email', 'sms', 'whatsapp', 'manual_share'));

-- CHECK constraint on status (owner approved)
ALTER TABLE public.gift_delivery_schedules
ADD CONSTRAINT chk_gift_delivery_schedules_status
CHECK (status IN ('pending', 'sent', 'failed', 'cancelled'));

-- Add indexes for delivery schedule queries
CREATE INDEX IF NOT EXISTS idx_gift_delivery_schedules_gift_instance_id
    ON public.gift_delivery_schedules(gift_instance_id);

CREATE INDEX IF NOT EXISTS idx_gift_delivery_schedules_status
    ON public.gift_delivery_schedules(status);

CREATE INDEX IF NOT EXISTS idx_gift_delivery_schedules_scheduled_at
    ON public.gift_delivery_schedules(scheduled_at);

CREATE INDEX IF NOT EXISTS idx_gift_delivery_schedules_sent_at
    ON public.gift_delivery_schedules(sent_at);

-- Migration 0009_media_management.sql will handle gift_media_assets additions
-- Migration 0011_indexes_constraints.sql will add additional indexes
-- Migration 0012_functions_triggers.sql will handle updated_at triggers
-- Migration 0014_storage_policies.sql will handle storage buckets and policies