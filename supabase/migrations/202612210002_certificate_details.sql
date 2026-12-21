BEGIN;

-- ========================================
-- CERTIFICATE EXTRACTED DETAILS
-- ========================================

CREATE TABLE IF NOT EXISTS public.certificate_details (
    certificate_id UUID PRIMARY KEY
        REFERENCES public.certificates(id)
        ON DELETE CASCADE,

    recipient_name TEXT,

    credential_id TEXT,

    expiry_date DATE,

    course_duration TEXT,

    completion_period TEXT,

    grade TEXT,

    score TEXT,

    created_at TIMESTAMPTZ NOT NULL
        DEFAULT now(),

    updated_at TIMESTAMPTZ NOT NULL
        DEFAULT now()
);

-- ========================================
-- ROW LEVEL SECURITY
-- ========================================

ALTER TABLE public.certificate_details
ENABLE ROW LEVEL SECURITY;

-- ========================================
-- ADMIN ACCESS
-- ========================================

DROP POLICY IF EXISTS
    "Owner can manage certificate details"
ON public.certificate_details;

CREATE POLICY
    "Owner can manage certificate details"
ON public.certificate_details
FOR ALL
TO authenticated
USING (
    (SELECT public.is_admin())
)
WITH CHECK (
    (SELECT public.is_admin())
);

-- ========================================
-- DATABASE PERMISSIONS
-- ========================================

REVOKE ALL
ON public.certificate_details
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.certificate_details
TO authenticated;

-- ========================================
-- AUTOMATIC TIMESTAMP UPDATE
-- ========================================

CREATE OR REPLACE FUNCTION
public.update_certificate_details_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS
    certificate_details_updated_at
ON public.certificate_details;

CREATE TRIGGER certificate_details_updated_at
BEFORE UPDATE
ON public.certificate_details
FOR EACH ROW
EXECUTE FUNCTION
public.update_certificate_details_timestamp();

COMMIT;