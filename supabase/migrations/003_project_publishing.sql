
BEGIN;

UPDATE public.projects
SET is_featured = false
WHERE is_featured = true
  AND is_published = false;

ALTER TABLE public.projects
DROP CONSTRAINT IF EXISTS
  featured_projects_must_be_published;

ALTER TABLE public.projects
ADD CONSTRAINT featured_projects_must_be_published
CHECK (
  NOT is_featured OR is_published
);

COMMIT;
