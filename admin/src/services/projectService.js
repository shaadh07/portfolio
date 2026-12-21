
import { supabase } from '../lib/supabase'

import {
  generateSlug,
  isValidSlug,
} from '../utils/slug'

const PROJECT_TABLE = 'projects'

const PROJECT_FIELDS = [
  'title',
  'slug',
  'subtitle',
  'project_type',
  'project_year',
  'role',
  'industry',
  'project_status',
  'overview_heading',
  'overview_description',
  'objective_heading',
  'objective_description',
  'solution_heading',
  'solution_description',
  'cover_image_url',
  'github_url',
  'live_url',
  'is_published',
  'is_featured',
  'display_order',
]

const PROJECT_LIST_SELECT = `
  id,
  title,
  slug,
  subtitle,
  project_type,
  project_year,
  project_status,
  cover_image_url,
  cover_image_path,
  github_url,
  live_url,
  is_published,
  is_featured,
  display_order,
  created_at,
  updated_at,
  published_at
`

const PROJECT_DETAIL_SELECT = `
  *,
  project_features (*),
  project_technologies (*),
  project_images (*)
`

/* Internal Utilities */

function handleError(error) {
  if (error) throw error
}

function prepareProjectPayload(values) {
  const payload = {}

  for (const field of PROJECT_FIELDS) {
    if (!Object.hasOwn(values, field)) {
      continue
    }

    const value = values[field]

    if (value === undefined) {
      continue
    }

    payload[field] =
      typeof value === 'string'
        ? value.trim()
        : value
  }

  if ('title' in payload && !payload.title) {
    throw new Error('Project title is required.')
  }

  if ('slug' in payload) {
    payload.slug = generateSlug(payload.slug)

    if (!isValidSlug(payload.slug)) {
      throw new Error('Invalid project slug.')
    }
  }

  if ('project_year' in payload) {
    const year = payload.project_year

    if (year === '' || year === null) {
      payload.project_year = null
    } else {
      const number = Number(year)

      if (!Number.isInteger(number)) {
        throw new Error('Invalid project year.')
      }

      payload.project_year = number
    }
  }

  if ('display_order' in payload) {
    const order = Number(payload.display_order)

    if (!Number.isInteger(order) || order < 0) {
      throw new Error('Invalid display order.')
    }

    payload.display_order = order
  }

  for (const field of [
    'cover_image_url',
    'github_url',
    'live_url',
  ]) {
    if (payload[field] === '') {
      payload[field] = null
    }
  }

  return payload
}

function sortRelatedItems(items = []) {
  return [...(items ?? [])].sort(
    (a, b) =>
      (a.display_order ?? 0) -
      (b.display_order ?? 0)
  )
}

function normalizeProject(project) {
  if (!project) return null

  return {
    ...project,

    project_features: sortRelatedItems(
      project.project_features
    ),

    project_technologies: sortRelatedItems(
      project.project_technologies
    ),

    project_images: sortRelatedItems(
      project.project_images
    ),
  }
}

/* Retrieve All Projects */

export async function getProjects({
  status = 'all',
  featured = 'all',
  sort = 'updated-desc',
} = {}) {
  let query = supabase
    .from(PROJECT_TABLE)
    .select(PROJECT_LIST_SELECT)

  if (status === 'published') {
    query = query.eq('is_published', true)
  }

  if (status === 'draft') {
    query = query.eq('is_published', false)
  }

  if (featured === 'featured') {
    query = query.eq('is_featured', true)
  }

  if (featured === 'not-featured') {
    query = query.eq('is_featured', false)
  }

  switch (sort) {
    case 'created-desc':
      query = query.order('created_at', {
        ascending: false,
      })
      break

    case 'created-asc':
      query = query.order('created_at', {
        ascending: true,
      })
      break

    case 'title-asc':
      query = query.order('title', {
        ascending: true,
      })
      break

    case 'title-desc':
      query = query.order('title', {
        ascending: false,
      })
      break

    case 'display-order':
      query = query.order('display_order', {
        ascending: true,
      })
      break

    default:
      query = query.order('updated_at', {
        ascending: false,
      })
  }

  const { data, error } = await query.order(
    'id',
    { ascending: true }
  )

  handleError(error)

  return data ?? []
}

/* Retrieve Project by ID */

export async function getProjectById(id) {
  if (!id) {
    throw new Error('Project ID is required.')
  }

  const { data, error } = await supabase
    .from(PROJECT_TABLE)
    .select(PROJECT_DETAIL_SELECT)
    .eq('id', id)
    .maybeSingle()

  handleError(error)

  return normalizeProject(data)
}

/* Retrieve Project by Slug */

export async function getProjectBySlug(slug) {
  if (!isValidSlug(slug)) {
    throw new Error('Invalid project slug.')
  }

  const { data, error } = await supabase
    .from(PROJECT_TABLE)
    .select(PROJECT_DETAIL_SELECT)
    .eq('slug', slug)
    .maybeSingle()

  handleError(error)

  return normalizeProject(data)
}

/* Check Slug Availability */

export async function isSlugAvailable(
  slug,
  excludeProjectId = null
) {
  if (!isValidSlug(slug)) {
    return false
  }

  let query = supabase
    .from(PROJECT_TABLE)
    .select('id', {
      count: 'exact',
      head: true,
    })
    .eq('slug', slug)

  if (excludeProjectId) {
    query = query.neq(
      'id',
      excludeProjectId
    )
  }

  const { count, error } = await query

  if (error) {
      throw error
    }

    return count === 0
  }

/* Create Project */

export async function createProject(values) {
  const payload = prepareProjectPayload(values)

  if (!payload.title) {
    throw new Error('Project title is required.')
  }

  payload.slug =
    payload.slug || generateSlug(payload.title)

  if (!isValidSlug(payload.slug)) {
    throw new Error('Invalid project slug.')
  }

  // New projects always begin as drafts.
  payload.is_published = false
  payload.is_featured = false
  payload.published_at = null

  const { data, error } = await supabase
    .from(PROJECT_TABLE)
    .insert(payload)
    .select()
    .single()

  handleError(error)

  return data
}

/* Update Project */

export async function updateProject(id, values) {
  if (!id) {
    throw new Error('Project ID is required.')
  }

  const payload = prepareProjectPayload(values)

  // Publishing is handled by dedicated functions.
  delete payload.is_published
  delete payload.is_featured

  if (Object.keys(payload).length === 0) {
    throw new Error('No project changes provided.')
  }

  const { data, error } = await supabase
    .from(PROJECT_TABLE)
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  handleError(error)

  return data
}

/* Delete Project */

export async function deleteProject(id) {
  if (!id) {
    throw new Error('Project ID is required.')
  }

  const { data, error } = await supabase
    .from(PROJECT_TABLE)
    .delete()
    .eq('id', id)
    .select('id')
    .single()

  handleError(error)

  return data
}

/* Publish Project */

export async function publishProject(id) {
  if (!id) {
    throw new Error('Project ID is required.')
  }

  const { data, error } = await supabase
    .from(PROJECT_TABLE)
    .update({
      is_published: true,
      published_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('is_published', false)
    .select()
    .single()

  handleError(error)

  return data
}

/* Unpublish Project */

export async function unpublishProject(id) {
  if (!id) {
    throw new Error('Project ID is required.')
  }

  const { data, error } = await supabase
    .from(PROJECT_TABLE)
    .update({
      is_published: false,
      is_featured: false,
      published_at: null,
    })
    .eq('id', id)
    .select()
    .single()

  handleError(error)

  return data
}

/* Manage Featured Projects */

export async function setProjectFeatured(
  id,
  featured
) {
  if (!id) {
    throw new Error('Project ID is required.')
  }

  if (typeof featured !== 'boolean') {
    throw new Error('Invalid featured value.')
  }

  let query = supabase
    .from(PROJECT_TABLE)
    .update({
      is_featured: featured,
    })
    .eq('id', id)

  if (featured) {
    query = query.eq('is_published', true)
  }

  const { data, error } = await query
    .select()
    .single()

  handleError(error)

  return data
}

/* Update Display Order */

export async function updateProjectOrder(
  id,
  displayOrder
) {
  if (!id) {
    throw new Error('Project ID is required.')
  }

  if (
    !Number.isInteger(displayOrder) ||
    displayOrder < 0
  ) {
    throw new Error('Invalid display order.')
  }

  const { data, error } = await supabase
    .from(PROJECT_TABLE)
    .update({
      display_order: displayOrder,
    })
    .eq('id', id)
    .select()
    .single()

  handleError(error)

  return data
}

/* Retrieve Project Counts */

export async function getProjectCounts() {
  const results = await Promise.all([
    supabase
      .from(PROJECT_TABLE)
      .select('id', {
        count: 'exact',
        head: true,
      }),

    supabase
      .from(PROJECT_TABLE)
      .select('id', {
        count: 'exact',
        head: true,
      })
      .eq('is_published', true),

    supabase
      .from(PROJECT_TABLE)
      .select('id', {
        count: 'exact',
        head: true,
      })
      .eq('is_published', false),

    supabase
      .from(PROJECT_TABLE)
      .select('id', {
        count: 'exact',
        head: true,
      })
      .eq('is_published', true)
      .eq('is_featured', true),
  ])

  for (const result of results) {
    handleError(result.error)
  }

  return {
    totalProjects: results[0].count ?? 0,
    publishedProjects: results[1].count ?? 0,
    draftProjects: results[2].count ?? 0,
    featuredProjects: results[3].count ?? 0,
  }
}
