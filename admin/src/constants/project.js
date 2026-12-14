
/* ==========================================
   Project Types
========================================== */

export const PROJECT_TYPES = [
  'Web Application',
  'Mobile Application',
  'Full Stack Application',
  'E-commerce',
  'UI/UX Design',
  'Software Application',
  'API / Backend',
  'Other',
]

/* ==========================================
   Project Statuses
========================================== */

export const PROJECT_STATUSES = [
  'Completed',
  'In Progress',
  'On Hold',
  'Archived',
]

/* ==========================================
   Publication Filters
========================================== */

export const PUBLISH_STATUSES = [
  {
    label: 'All statuses',
    value: 'all',
  },
  {
    label: 'Published',
    value: 'published',
  },
  {
    label: 'Draft',
    value: 'draft',
  },
]

/* ==========================================
   Featured Filters
========================================== */

export const FEATURED_FILTERS = [
  {
    label: 'All projects',
    value: 'all',
  },
  {
    label: 'Featured',
    value: 'featured',
  },
  {
    label: 'Not featured',
    value: 'not-featured',
  },
]

/* ==========================================
   Project Sorting Options
========================================== */

export const PROJECT_SORT_OPTIONS = [
  {
    label: 'Recently updated',
    value: 'updated-desc',
  },
  {
    label: 'Newest first',
    value: 'created-desc',
  },
  {
    label: 'Oldest first',
    value: 'created-asc',
  },
  {
    label: 'Title A–Z',
    value: 'title-asc',
  },
  {
    label: 'Title Z–A',
    value: 'title-desc',
  },
  {
    label: 'Display order',
    value: 'display-order',
  },
]

/* ==========================================
   Default Project Form Values
========================================== */

export const DEFAULT_PROJECT_VALUES = {
  title: '',
  slug: '',
  subtitle: '',

  project_type: '',
  project_year: '',
  role: '',
  industry: '',
  project_status: 'Completed',

  overview_heading: 'Project Overview',
  overview_description: '',

  objective_heading: 'Project Objective',
  objective_description: '',

  solution_heading: 'Project Solution',
  solution_description: '',

  cover_image_url: '',
  cover_image_path: '',

  github_url: '',
  live_url: '',

  is_published: false,
  is_featured: false,
  display_order: 0,

  features: [],
  technologies: [],
  images: [],
}

/* ==========================================
   Project Media Storage
========================================== */

export const PROJECT_MEDIA_BUCKET =
  'project-media'

export const MAX_PROJECT_IMAGE_SIZE =
  5 * 1024 * 1024

export const ALLOWED_PROJECT_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]

export const PROJECT_IMAGE_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

export const PROJECT_IMAGE_URL_EXPIRY = 3600
