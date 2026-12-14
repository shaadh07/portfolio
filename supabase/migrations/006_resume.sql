
BEGIN;

CREATE TABLE public.resume (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.resume ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view resume"
ON public.resume
FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Owner can manage resume"
ON public.resume
FOR ALL TO authenticated
USING ((SELECT public.is_admin()))
WITH CHECK ((SELECT public.is_admin()));

GRANT SELECT ON public.resume TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.resume TO authenticated;

INSERT INTO storage.buckets (
    id, name, public,
    file_size_limit, allowed_mime_types
)
VALUES (
    'resume',
    'resume',
    true,
    5242880,
    ARRAY['application/pdf']
);

CREATE POLICY "Owner can upload resume"
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'resume'
    AND (SELECT public.is_admin())
);

CREATE POLICY "Owner can read resume storage"
ON storage.objects
FOR SELECT TO authenticated
USING (
    bucket_id = 'resume'
    AND (SELECT public.is_admin())
);

CREATE POLICY "Owner can delete resume files"
ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'resume'
    AND (SELECT public.is_admin())
);

COMMIT;
