BEGIN;

CREATE TABLE public.certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    issuer TEXT NOT NULL,
    issued_date DATE,
    image_url TEXT,
    credential_url TEXT,
    is_published BOOLEAN NOT NULL DEFAULT false,
    display_order INTEGER NOT NULL DEFAULT 0
        CHECK (display_order >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.certificates
ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published certificates"
ON public.certificates
FOR SELECT
TO anon, authenticated
USING (is_published = true);

CREATE POLICY "Owner can manage certificates"
ON public.certificates
FOR ALL
TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

GRANT SELECT ON public.certificates TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.certificates TO authenticated;

CREATE INDEX certificates_public_order_idx
ON public.certificates (display_order)
WHERE is_published = true;

COMMIT;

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
);

CREATE POLICY "Owner can upload certificates"
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'certificates'
    AND (SELECT public.is_admin())
);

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

CREATE POLICY "Owner can delete certificates"
ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'certificates'
    AND (SELECT public.is_admin())
);

CREATE POLICY "Owner can list certificates"
ON storage.objects
FOR SELECT TO authenticated
USING (
    bucket_id = 'certificates'
    AND (SELECT public.is_admin())
);
