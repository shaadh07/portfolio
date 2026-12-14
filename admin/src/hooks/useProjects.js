
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  getProjects,
  getProjectCounts,
} from '../services/projectService'

import {
  getProjectImageUrl,
} from '../services/storageService'

const INITIAL_COUNTS = {
  totalProjects: 0,
  publishedProjects: 0,
  draftProjects: 0,
  featuredProjects: 0,
}

/* ==========================================
   Resolve Project Cover Images
========================================== */

async function resolveProjectCovers(projects) {
  return Promise.all(
    projects.map(async (project) => {
      let coverImageSrc =
        project.cover_image_url || null

      if (project.cover_image_path) {
        try {
          coverImageSrc =
            await getProjectImageUrl(
              project.cover_image_path
            )
        } catch (error) {
          console.warn(
            'Unable to load project cover:',
            project.id,
            error.message
          )
        }
      }

      return {
        ...project,
        coverImageSrc,
      }
    })
  )
}

/* ==========================================
   Search Projects
========================================== */

function searchProjects(projects, search) {
  const query = search.trim().toLowerCase()

  if (!query) {
    return projects
  }

  const keywords = query.split(/\s+/)

  return projects.filter((project) => {
    const searchableText = [
      project.title,
      project.slug,
      project.subtitle,
      project.project_type,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return keywords.every((keyword) =>
      searchableText.includes(keyword)
    )
  })
}

/* ==========================================
   Projects Hook
========================================== */

export default function useProjects({
  search = '',
  status = 'all',
  featured = 'all',
  sort = 'updated-desc',
} = {}) {
  const [projects, setProjects] = useState([])

  const [counts, setCounts] = useState(
    INITIAL_COUNTS
  )

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [lastUpdated, setLastUpdated] =
    useState(null)

  const [refreshKey, setRefreshKey] =
    useState(0)

  /* Refresh database records */

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1)
  }, [])

  /* Retrieve projects from Supabase */

  useEffect(() => {
    let active = true

    async function loadProjects() {
      setLoading(true)
      setError('')

      try {
        const [
          projectData,
          projectCounts,
        ] = await Promise.all([
          getProjects({
            status,
            featured,
            sort,
          }),

          getProjectCounts(),
        ])

        if (!active) return

        const resolvedProjects =
          await resolveProjectCovers(
            projectData
          )

        if (!active) return

        setProjects(resolvedProjects)
        setCounts(projectCounts)
        setLastUpdated(new Date())
      } catch (err) {
        if (!active) return

        console.error(
          'Unable to load projects:',
          err
        )

        setError(
          'Unable to load projects. Please try again.'
        )
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProjects()

    return () => {
      active = false
    }
  }, [
    status,
    featured,
    sort,
    refreshKey,
  ])

  /* Client-side search */

  const filteredProjects = useMemo(() => {
    return searchProjects(
      projects,
      search
    )
  }, [projects, search])

  /* Determine active filters */

  const hasActiveFilters =
    search.trim() !== '' ||
    status !== 'all' ||
    featured !== 'all'

  const hasCustomSort =
    sort !== 'updated-desc'

  return {
    projects: filteredProjects,
    counts,
    loading,
    error,
    lastUpdated,
    refresh,
    hasActiveFilters,
    hasCustomSort,
    resultCount: filteredProjects.length,
  }
}
