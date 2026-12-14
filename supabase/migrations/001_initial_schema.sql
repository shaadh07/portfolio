
-- Owner authorization table

CREATE TABLE public.admin_users (
    user_id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.admin_users
ENABLE ROW LEVEL SECURITY;

-- Prevent direct access from frontend clients
REVOKE ALL ON public.admin_users
FROM anon, authenticated;

-- Check whether the current user is an authorized admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_users
        WHERE user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_admin()
TO authenticated;



CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    subtitle TEXT,

    project_type TEXT,
    project_year INTEGER,
    role TEXT,
    industry TEXT,
    project_status TEXT,

    overview_heading TEXT,
    overview_description TEXT,

    objective_heading TEXT,
    objective_description TEXT,

    solution_heading TEXT,
    solution_description TEXT,

    cover_image_url TEXT,
    github_url TEXT,
    live_url TEXT,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,

    display_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ,

    CONSTRAINT valid_slug CHECK (
        slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    )
);

ALTER TABLE public.projects
ENABLE ROW LEVEL SECURITY;



CREATE TABLE public.project_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    project_id UUID NOT NULL
        REFERENCES public.projects(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL,
    description TEXT,

    display_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.project_features
ENABLE ROW LEVEL SECURITY;



CREATE TABLE public.project_technologies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    project_id UUID NOT NULL
        REFERENCES public.projects(id)
        ON DELETE CASCADE,

    name TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,

    UNIQUE (project_id, name)
);

ALTER TABLE public.project_technologies
ENABLE ROW LEVEL SECURITY;



CREATE TABLE public.project_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    project_id UUID NOT NULL
        REFERENCES public.projects(id)
        ON DELETE CASCADE,

    image_url TEXT NOT NULL,
    storage_path TEXT,

    title TEXT,
    description TEXT,
    alt_text TEXT,

    display_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.project_images
ENABLE ROW LEVEL SECURITY;



-- Public access to published projects

CREATE POLICY "Public read published projects"
ON public.projects
FOR SELECT
TO anon, authenticated
USING (is_published = TRUE);


-- Owner access to all projects

CREATE POLICY "Admin manage projects"
ON public.projects
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- Public access to published project features

CREATE POLICY "Public read project features"
ON public.project_features
FOR SELECT
TO anon, authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.projects p
        WHERE p.id = project_id
        AND p.is_published = TRUE
    )
);


-- Owner access to project features

CREATE POLICY "Admin manage project features"
ON public.project_features
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- Public access to published project technologies

CREATE POLICY "Public read project technologies"
ON public.project_technologies
FOR SELECT
TO anon, authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.projects p
        WHERE p.id = project_id
        AND p.is_published = TRUE
    )
);


-- Owner access to project technologies

CREATE POLICY "Admin manage project technologies"
ON public.project_technologies
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- Public access to published project images

CREATE POLICY "Public read project images"
ON public.project_images
FOR SELECT
TO anon, authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.projects p
        WHERE p.id = project_id
        AND p.is_published = TRUE
    )
);


-- Owner access to project images

CREATE POLICY "Admin manage project images"
ON public.project_images
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());


-- Explicit API permissions

GRANT SELECT ON
    public.projects,
    public.project_features,
    public.project_technologies,
    public.project_images
TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON
    public.projects,
    public.project_features,
    public.project_technologies,
    public.project_images
TO authenticated;



-- Automatically update modification timestamps

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER projects_updated_at
BEFORE UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();


-- Automatically maintain publishing timestamp

CREATE OR REPLACE FUNCTION public.set_published_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF NEW.is_published THEN
        IF TG_OP = 'INSERT' THEN
            NEW.published_at = NOW();
        ELSIF NOT OLD.is_published THEN
            NEW.published_at = NOW();
        ELSE
            NEW.published_at = OLD.published_at;
        END IF;
    ELSE
        NEW.published_at = NULL;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER projects_published_at
BEFORE INSERT OR UPDATE ON public.projects
FOR EACH ROW
EXECUTE FUNCTION public.set_published_at();


-- Improve database query performance

CREATE INDEX idx_projects_visibility
ON public.projects (
    is_published,
    is_featured,
    display_order
);

CREATE INDEX idx_project_features_project
ON public.project_features (
    project_id,
    display_order
);

CREATE INDEX idx_project_images_project
ON public.project_images (
    project_id,
    display_order
);

CREATE INDEX idx_project_technologies_project
ON public.project_technologies (
    project_id,
    display_order
);
