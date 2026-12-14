
import {
  useEffect,
  useState,
} from 'react'

import {
  FolderKanban,
  Globe,
  FileText,
  Star,
  Award,
  Users,
  RefreshCw,
  AlertCircle,
  Database,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'

import StatCard from '../components/dashboard/StatCard'
import QuickActions from '../components/dashboard/QuickActions'
import RecentProjects from '../components/dashboard/RecentProjects'
import VisitorChart from '../components/dashboard/VisitorChart'

import {
  getDashboardStats,
  getRecentProjects,
} from '../services/dashboardService'
import { supabase } from '../lib/supabase'

const statistics = [
  {
    key: 'totalProjects',
    title: 'Total projects',
    description: 'All portfolio projects',
    icon: FolderKanban,
    available: true,
  },
  {
    key: 'publishedProjects',
    title: 'Published projects',
    description: 'Visible on your portfolio',
    icon: Globe,
    available: true,
  },
  {
    key: 'draftProjects',
    title: 'Draft projects',
    description: 'Unpublished projects',
    icon: FileText,
    available: true,
  },
  {
    key: 'featuredProjects',
    title: 'Featured projects',
    description: 'Published homepage selections',
    icon: Star,
    available: true,
  },
  {
    key: 'totalCertificates',
    title: 'Certificates',
    description: 'Integration pending',
    icon: Award,
    available: false,
  },
  {
    key: 'totalVisitors',
    title: 'Total visitors',
    description: 'Tracking not configured',
    icon: Users,
    available: false,
  },
]

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  const [projects, setProjects] = useState([])

  const [statsLoading, setStatsLoading] =
    useState(true)

  const [projectsLoading, setProjectsLoading] =
    useState(true)

  const [statsError, setStatsError] =
    useState('')

  const [projectsError, setProjectsError] =
    useState('')

  const [lastUpdated, setLastUpdated] =
    useState(null)

  const [statsRefreshKey, setStatsRefreshKey] =
    useState(0)

  const [
    projectsRefreshKey,
    setProjectsRefreshKey,
  ] = useState(0)

  const loading =
    statsLoading || projectsLoading

  /* Load Dashboard Statistics */

  useEffect(() => {
    let active = true

    async function loadStats() {
      setStatsLoading(true)
      setStatsError('')

      try {
        const data = await getDashboardStats()

        if (!active) return

        setStats(data)
        setLastUpdated(new Date())
      } catch (err) {
        if (!active) return

        console.error(
          'Dashboard statistics error:',
          err
        )

        setStatsError(
          'Unable to load dashboard statistics. Please try again.'
        )
      } finally {
        if (active) {
          setStatsLoading(false)
        }
      }
    }

    loadStats()

    return () => {
      active = false
    }
  }, [statsRefreshKey])

  /* Load Recent Projects */

  useEffect(() => {
    let active = true

    async function loadProjects() {
      setProjectsLoading(true)
      setProjectsError('')

      try {
        const data = await getRecentProjects(5)

        if (!active) return

        setProjects(data)
      } catch (err) {
        if (!active) return

        console.error(
          'Recent projects error:',
          err
        )

        setProjectsError(
          'Unable to load recent projects.'
        )
      } finally {
        if (active) {
          setProjectsLoading(false)
        }
      }
    }

    loadProjects()

    return () => {
      active = false
    }
  }, [projectsRefreshKey])

  /* Refresh Actions */

  function handleRefresh() {
    if (loading) return

    setStatsRefreshKey((previous) => previous + 1)

    setProjectsRefreshKey(
      (previous) => previous + 1
    )
  }

  function retryStats() {
    if (statsLoading) return

    setStatsRefreshKey((previous) => previous + 1)
  }

  function retryProjects() {

    if (projectsLoading) return

    setProjectsRefreshKey(
      (previous) => previous + 1
    )
  }


  async function testSessionRefresh() {
    const { error } = await supabase.auth.refreshSession()

    if (error) {
      console.error('Session refresh failed:', error)
      return
    }

    console.info('Session refreshed successfully')
  }


  return (
    <div className="space-y-6">

      {/* Page Header */}


      <PageHeader
        title="Overview"
        description="Monitor and manage your portfolio."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={testSessionRefresh}
            >
              Test session refresh
            </Button>

            <Button
              variant="outline"
              icon={RefreshCw}
              loading={loading}
              onClick={handleRefresh}
            >
              Refresh
            </Button>
          </div>
        }
      />


      {/* Statistics Error */}

      {statsError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-panel border border-danger/20 bg-danger-light p-4 sm:flex-row sm:items-center"
        >

          <AlertCircle
            size={20}
            className="shrink-0 text-danger"
            aria-hidden="true"
          />

          <div className="flex-1">

            <p className="text-sm font-medium text-danger">
              Unable to retrieve statistics
            </p>

            <p className="mt-1 text-xs text-danger">
              {statsError}
            </p>

          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={retryStats}
            disabled={statsLoading}
          >
            Try again
          </Button>

        </div>
      )}

      {/* Statistics Grid */}

      <section aria-label="Portfolio statistics">

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">

          {statistics.map((item) => (
            <StatCard
              key={item.key}
              title={item.title}
              value={stats?.[item.key]}
              description={item.description}
              icon={item.icon}
              loading={
                statsLoading && item.available
              }
            />
          ))}

        </div>

      </section>

      {/* Dashboard Content */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-5">

        <div className="min-w-0 xl:col-span-2">

          <QuickActions />

        </div>

        <div className="min-w-0 xl:col-span-3">

          <RecentProjects
            projects={projects}
            loading={projectsLoading}
            error={projectsError}
            onRetry={retryProjects}
          />

        </div>

      </div>

      {/* Visitor Activity */}

      <VisitorChart />

      {/* Database Status */}

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">

        <div className="flex items-center gap-2">

          <Database
            size={14}
            className={
              statsError || projectsError
                ? 'text-danger'
                : loading
                  ? 'text-muted'
                  : 'text-success'
            }
            aria-hidden="true"
          />

          <span>
            {statsError || projectsError
              ? 'Some dashboard data is unavailable'
              : loading
                ? 'Retrieving dashboard data...'
                : 'Dashboard data retrieved from Supabase'}
          </span>

        </div>

        {lastUpdated && (
          <span>
            Statistics last updated:{' '}
            {lastUpdated.toLocaleTimeString()}
          </span>
        )}

      </div>

    </div>
  )
}
