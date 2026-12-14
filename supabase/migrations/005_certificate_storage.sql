
BEGIN;

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'certificates',
    'certificates',
    true,
    5242880,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf'
    ]
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Owner can upload certificates"
ON storage.objects;

CREATE POLICY "Owner can upload certificates"
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'certificates'
    AND (SELECT public.is_admin())
);

DROP POLICY IF EXISTS "Owner can update certificates"
ON storage.objects;

CREATE POLICY "Owner can update certificates"
ON storage.objects
FOR UPDATE TO authenticated
USING (
    bucket_id = 'certificates'
    AND (SELECT public.is_admin())
)
WITH CHECK (
    bucket_id = 'certificates'
    AND (SELECT public.is_admin())
);

DROP POLICY IF EXISTS "Owner can delete certificates"
ON storage.objects;

CREATE POLICY "Owner can delete certificates"
ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'certificates'
    AND (SELECT public.is_admin())
);

DROP POLICY IF EXISTS "Owner can list certificates"
ON storage.objects;

CREATE POLICY "Owner can list certificates"
ON storage.objects
FOR SELECT TO authenticated
USING (
    bucket_id = 'certificates'
    AND (SELECT public.is_admin())
);

COMMIT;
