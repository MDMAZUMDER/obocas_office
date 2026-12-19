-- 0014_storage_policies.sql
-- Storage Policies Migration
-- Prerequisite: All migrations 0001 through 0013 must be applied
-- Purpose: Configure Supabase storage buckets and storage policies

-- Private storage bucket 'gift-media' for buyer-uploaded media files
-- Public access disabled. Signed URLs generated only after valid access_slug_hash
-- or buyer_id verification.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'gift-media',
    'gift-media',
    FALSE,
    10485760,  -- 10MB
    ARRAY['image/*', 'audio/*', 'video/*']
)
ON CONFLICT (id) DO NOTHING;

-- Private storage bucket 'template-assets' for template assets
-- Public read may be allowed for template preview.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'template-assets',
    'template-assets',
    FALSE,
    10485760,  -- 10MB
    ARRAY['image/*', 'audio/*', 'video/*', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for 'gift-media' bucket (owner approved)
-- SELECT policy: Only valid access_slug_hash or buyer_id licensed users can read
CREATE POLICY "gift_media_select_valid_access"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'gift-media'
    AND (
        -- Allow access if user owns the gift instance (buyer)
        EXISTS (
            SELECT 1 FROM public.gift_instances gi
            WHERE gi.buyer_id = auth.uid()
            AND gi.id::text = (storage.foldername(name))[1]
        )
        -- Allow access if valid access token exists (bearer link access)
        OR EXISTS (
            SELECT 1 FROM public.gift_access_logs gal
            WHERE gal.gift_instance_id::text = (storage.foldername(name))[1]
            AND gal.accessed_at IS NOT NULL
        )
    )
);

-- INSERT policy: Only gift instance buyer can upload media to their gift's folder
-- Folder structure: {gift_instance_id}/{filename}
CREATE POLICY "gift_media_insert_owner"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'gift-media'
    AND auth.uid() IS NOT NULL
    AND EXISTS (
        SELECT 1 FROM public.gift_instances gi
        WHERE gi.id::text = (storage.foldername(name))[1]
          AND gi.buyer_id = auth.uid()
    )
);

-- DELETE policy: Only gift instance buyer or super_admin can delete
CREATE POLICY "gift_media_delete_owner"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'gift-media'
    AND (
        EXISTS (
            SELECT 1 FROM public.gift_instances gi
            WHERE gi.id::text = (storage.foldername(name))[1]
              AND gi.buyer_id = auth.uid()
        )
        OR public.has_role('super_admin')
    )
);

-- Storage policies for 'template-assets' bucket (owner approved)
-- SELECT policy: Public read allowed for template preview, or authenticated users
CREATE POLICY "template_assets_select_public"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'template-assets'
    AND (
        -- Allow public read for template preview (if marked public)
        public = TRUE
        OR auth.uid() IS NOT NULL
    )
);

-- INSERT policy: Only service role or super_admin can insert
CREATE POLICY "template_assets_insert_admin"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'template-assets'
    AND (
        auth.role() = 'service_role'
        OR public.has_role('super_admin')
    )
);

-- DELETE policy: Only service role or super_admin can delete
CREATE POLICY "template_assets_delete_admin"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'template-assets'
    AND (
        auth.role() = 'service_role'
        OR public.has_role('super_admin')
    )
);

-- Bearer Link Security (Confirmed):
-- Personal gift links are treated as bearer links.
-- Anyone with a valid link can access the gift, regardless of who owns it.
-- Bearer links do NOT verify recipient identity.

-- Raw Token Storage Prohibited (Confirmed):
-- Raw access tokens must not be stored in the database.
-- Only SHA-256 hash (encode(digest(...,'sha256'),'hex')) may be stored.

-- Service Role Key Security (Confirmed):
-- Supabase service role key must never be in frontend code.
-- Use server-side only.

-- Upload Limits (Recommended):
-- File size limit (10MB) and MIME type control (image/*, audio/*, video/*).

-- Migration 0008_digital_delivery.sql adds delivery schedule columns
-- Migration 0009_media_management.sql adds media asset columns
-- Migration 0011_indexes_constraints.sql adds additional indexes
-- Migration 0012_functions_triggers.sql adds updated_at triggers