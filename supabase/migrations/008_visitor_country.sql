BEGIN;

-- Add visitor country information

ALTER TABLE public.analytics_events
ADD COLUMN IF NOT EXISTS country_code TEXT
CHECK (
    country_code IS NULL
    OR country_code ~ '^[A-Z]{2}$'
);


-- Analytics tracking with country support

CREATE OR REPLACE FUNCTION public.track_event_with_country(
    p_event_type TEXT,
    p_session_id UUID,
    p_page_path TEXT,
    p_event_label TEXT,
    p_referrer TEXT,
    p_device_type TEXT,
    p_country_code TEXT DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

    -- Preserve existing rate limiting

    IF (
        SELECT count(*)
        FROM public.analytics_events
        WHERE session_id = p_session_id
        AND created_at > now() - interval '1 minute'
    ) >= 30 THEN
        RETURN;
    END IF;


    -- Record analytics event

    INSERT INTO public.analytics_events (
        event_type,
        session_id,
        page_path,
        event_label,
        referrer,
        device_type,
        country_code
    )
    VALUES (
        p_event_type,
        p_session_id,
        left(p_page_path, 250),
        left(p_event_label, 150),
        left(p_referrer, 250),
        p_device_type,

        CASE
            WHEN upper(trim(p_country_code)) ~ '^[A-Z]{2}$'
            AND upper(trim(p_country_code)) <> 'XX'
            THEN upper(trim(p_country_code))
            ELSE NULL
        END
    );

END;
$$;


-- Function permissions

REVOKE ALL ON FUNCTION public.track_event_with_country(
    TEXT,
    UUID,
    TEXT,
    TEXT,
    TEXT,
    TEXT,
    TEXT
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.track_event_with_country(
    TEXT,
    UUID,
    TEXT,
    TEXT,
    TEXT,
    TEXT,
    TEXT
) TO anon, authenticated;

COMMIT;