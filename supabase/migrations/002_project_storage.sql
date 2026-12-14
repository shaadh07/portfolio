
BEGIN;

-- ============================================
-- 1. CREATE PRIVATE PROJECT MEDIA BUCKET
-- ============================================

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'project-media',
    'project-media',
    false,
    5242880,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/avif'
    ]::text[]
)
ON CONFLICT (id)
DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;


-- ============================================
-- 2. REMOVE EXISTING NAMED POLICIES
-- ============================================

DROP POLICY IF EXISTS "Owner can read project media"
ON storage.objects;

DROP POLICY IF EXISTS "Owner can upload project media"
ON storage.objects;

DROP POLICY IF EXISTS "Owner can update project media"
ON storage.objects;

DROP POLICY IF EXISTS "Owner can delete project media"
ON storage.objects;


-- ============================================
-- 3. OWNER READ POLICY
-- ============================================

CREATE POLICY "Owner can read project media"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'project-media'
    AND (SELECT public.is_admin())
);


-- ============================================
-- 4. OWNER UPLOAD POLICY
-- ============================================

CREATE POLICY "Owner can upload project media"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'project-media'
    AND (SELECT public.is_admin())
);


-- ============================================
-- 5. OWNER UPDATE POLICY
-- ============================================

CREATE POLICY "Owner can update project media"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'project-media'
    AND (SELECT public.is_admin())
)
WITH CHECK (
    bucket_id = 'project-media'
    AND (SELECT public.is_admin())
);


-- ============================================
-- 6. OWNER DELETE POLICY
-- ============================================

CREATE POLICY "Owner can delete project media"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'project-media'
    AND (SELECT public.is_admin())
);


-- ============================================
-- 7. ADD COVER IMAGE STORAGE PATH
-- ============================================

ALTER TABLE public.projects
ADD COLUMN IF NOT EXISTS cover_image_path text;

COMMIT;
