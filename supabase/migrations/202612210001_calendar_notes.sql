BEGIN;

-- =========================================
-- CALENDAR EVENTS
-- =========================================

CREATE TABLE public.planner_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    owner_id UUID NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL
        CHECK (char_length(trim(title)) BETWEEN 1 AND 150),

    description TEXT NOT NULL DEFAULT '',

    category TEXT NOT NULL DEFAULT 'project'
        CHECK (
            category IN (
                'project',
                'personal',
                'reminder',
                'portfolio',
                'deadline'
            )
        ),

    starts_on DATE NOT NULL,

    ends_on DATE NOT NULL,

    start_time TIME,

    end_time TIME,

    all_day BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CHECK (ends_on >= starts_on),

    CHECK (
        (
            all_day = TRUE
            AND start_time IS NULL
            AND end_time IS NULL
        )
        OR
        (
            all_day = FALSE
            AND start_time IS NOT NULL
            AND (
                end_time IS NULL
                OR ends_on > starts_on
                OR end_time > start_time
            )
        )
    )
);

-- Calendar Indexes

CREATE INDEX planner_events_owner_date_idx
ON public.planner_events (owner_id, starts_on);

CREATE INDEX planner_events_owner_end_date_idx
ON public.planner_events (owner_id, ends_on);


-- =========================================
-- NOTES
-- =========================================

CREATE TABLE public.planner_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    owner_id UUID NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL DEFAULT 'Untitled'
        CHECK (char_length(trim(title)) BETWEEN 1 AND 150),

    content TEXT NOT NULL DEFAULT '',

    color TEXT NOT NULL DEFAULT 'default'
        CHECK (
            color IN (
                'default',
                'blue',
                'purple',
                'green',
                'amber'
            )
        ),

    is_pinned BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Notes Index

CREATE INDEX planner_notes_owner_updated_idx
ON public.planner_notes (
    owner_id,
    is_pinned DESC,
    updated_at DESC
);


-- =========================================
-- AUTOMATIC UPDATED TIMESTAMPS
-- =========================================

CREATE FUNCTION public.touch_planner_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER planner_events_updated_at
BEFORE UPDATE ON public.planner_events
FOR EACH ROW
EXECUTE FUNCTION public.touch_planner_updated_at();

CREATE TRIGGER planner_notes_updated_at
BEFORE UPDATE ON public.planner_notes
FOR EACH ROW
EXECUTE FUNCTION public.touch_planner_updated_at();


-- =========================================
-- ROW LEVEL SECURITY
-- =========================================

ALTER TABLE public.planner_events
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.planner_notes
ENABLE ROW LEVEL SECURITY;


-- Calendar Access Policy

CREATE POLICY "Owner can manage calendar events"
ON public.planner_events
FOR ALL
TO authenticated
USING (
    owner_id = (SELECT auth.uid())
    AND (SELECT public.is_admin())
)
WITH CHECK (
    owner_id = (SELECT auth.uid())
    AND (SELECT public.is_admin())
);


-- Notes Access Policy

CREATE POLICY "Owner can manage notes"
ON public.planner_notes
FOR ALL
TO authenticated
USING (
    owner_id = (SELECT auth.uid())
    AND (SELECT public.is_admin())
)
WITH CHECK (
    owner_id = (SELECT auth.uid())
    AND (SELECT public.is_admin())
);


-- =========================================
-- DATABASE PERMISSIONS
-- =========================================

REVOKE ALL
ON public.planner_events, public.planner_notes
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.planner_events, public.planner_notes
TO authenticated;

COMMIT;
