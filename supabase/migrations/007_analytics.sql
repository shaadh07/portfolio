BEGIN;

CREATE TABLE public.analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type TEXT NOT NULL
        CHECK (event_type IN (
            'page_view',
            'project_click',
            'resume_click',
            'certificate_click'
        )),
    session_id UUID NOT NULL,
    page_path TEXT NOT NULL
        CHECK (char_length(page_path) <= 250),
    event_label TEXT
        CHECK (char_length(event_label) <= 150),
    referrer TEXT
        CHECK (char_length(referrer) <= 250),
    device_type TEXT NOT NULL
        CHECK (device_type IN (
            'Desktop', 'Mobile', 'Tablet'
        )),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.analytics_events
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.analytics_events
FROM anon, authenticated;

GRANT SELECT ON public.analytics_events
TO authenticated;

CREATE POLICY "Owner can read analytics"
ON public.analytics_events
FOR SELECT TO authenticated
USING ((SELECT public.is_admin()));

CREATE INDEX analytics_created_at_idx
ON public.analytics_events (created_at DESC);

CREATE INDEX analytics_session_idx
ON public.analytics_events (session_id);

CREATE OR REPLACE FUNCTION public.track_event(
    p_event_type TEXT,
    p_session_id UUID,
    p_page_path TEXT,
    p_event_label TEXT,
    p_referrer TEXT,
    p_device_type TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF (
        SELECT count(*)
        FROM public.analytics_events
        WHERE session_id = p_session_id
        AND created_at > now() - interval '1 minute'
    ) >= 30 THEN
        RETURN;
    END IF;

    INSERT INTO public.analytics_events (
        event_type,
        session_id,
        page_path,
        event_label,
        referrer,
        device_type
    )
    VALUES (
        p_event_type,
        p_session_id,
        left(p_page_path, 250),
        left(p_event_label, 150),
        left(p_referrer, 250),
        p_device_type
    );
END;
$$;

REVOKE ALL ON FUNCTION public.track_event(
    TEXT, UUID, TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.track_event(
    TEXT, UUID, TEXT, TEXT, TEXT, TEXT
) TO anon, authenticated;

COMMIT;