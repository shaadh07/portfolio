
import { useEffect, useState } from 'react'

import { getProjectById } from '../services/projectService'

export default function useProject(projectId) {
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadProject() {
      setLoading(true)
      setError('')
      setProject(null)

      try {
        const data = await getProjectById(projectId)

        if (!active) return

        setProject(data)
      } catch (err) {
        if (!active) return

        console.error('Unable to load project:', err)
        setError('Unable to load project. Please try again.')
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProject()

    return () => {
      active = false
    }
  }, [projectId, refreshKey])

  function refresh() {
    setRefreshKey((previous) => previous + 1)
  }

  return {
    project,
    loading,
    error,
    refresh,
  }
}
