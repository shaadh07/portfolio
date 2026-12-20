import { useEffect, useState } from 'react'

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

/* Dashboard Statistics */

const statistics = [
  {
    key: 'totalProjects',
    title: 'Total projects',
    icon: FolderKanban,
    available: true,
  },
  {
    key: 'publishedProjects',
    title: 'Published projects',
    icon: Globe,
    iconClassName: 'text-success',
    available: true,
  },
  {
    key: 'draftProjects',
    title: 'Draft projects',
    icon: FileText,
    available: true,
  },
  {
    key: 'featuredProjects',
    title: 'Featured projects',
    icon: Star,
    iconClassName: 'text-warning',
    available: true,
  },
  {
    key: 'totalCertificates',
    title: 'Certificates',
    icon: Award,
    iconClassName: 'text-chart-certificates',
    available: false,
  },
  {
    key: 'totalVisitors',
    title: 'Total visitors',
    icon: Users,
    iconClassName: 'text-chart-visitors',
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

  const [projectsRefreshKey, setProjectsRefreshKey] =
    useState(0)

  const loading = statsLoading || projectsLoading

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

    setStatsRefreshKey(
      (previous) => previous + 1
    )

    setProjectsRefreshKey(
      (previous) => previous + 1
    )
  }

  function retryStats() {
    if (statsLoading) return

    setStatsRefreshKey(
      (previous) => previous + 1
    )
  }

  function retryProjects() {
    if (projectsLoading) return

    setProjectsRefreshKey(
      (previous) => previous + 1
    )
  }

  /* Dashboard Layout */

  return (
    <div className="space-y-4">

      {/* Page Header */}

      <PageHeader
        title="Overview"
        actions={
          <Button
            variant="outline"
            icon={RefreshCw}
            loading={loading}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
        }
      />

      {/* Statistics Error */}

      {statsError && (
        <div
          role="alert"
          className="
            flex flex-col gap-3
            rounded-panel
            border border-danger/20
            bg-danger-light p-4
            sm:flex-row sm:items-center
          "
        >

          <AlertCircle
            size={18}
            className="shrink-0 text-danger"
            aria-hidden="true"
          />

          <div className="flex-1">

            <p className="text-sm font-semibold text-danger">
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

        <div
          className="
            grid grid-cols-2 gap-3
            sm:grid-cols-3
            2xl:grid-cols-6
          "
        >

          {statistics.map((item) => (
            <StatCard
              key={item.key}
              title={item.title}
              value={stats?.[item.key]}
              icon={item.icon}
              iconClassName={item.iconClassName}
              loading={
                statsLoading && item.available
              }
            />
          ))}

        </div>

      </section>

      {/* Visitor Activity and Quick Actions */}

      <div
        className="
          grid grid-cols-1 gap-4
          xl:grid-cols-5
          xl:items-stretch
        "
      >

        {/* Visitor Chart */}

        <div className="min-w-0 xl:col-span-3">

          <VisitorChart refreshKey={statsRefreshKey} />
        </div>

        {/* Quick Actions */}

        <div className="min-w-0 xl:col-span-2">

          <QuickActions />

        </div>

      </div>

      {/* Recent Projects */}

      <section className="min-w-0">

        <RecentProjects
          projects={projects}
          loading={projectsLoading}
          error={projectsError}
          onRetry={retryProjects}
        />

      </section>

      {/* Database Status */}

      <div
        className="
          flex flex-wrap items-center
          justify-between gap-2
          px-1 py-2
          text-[11px] text-muted
        "
      >

        <div className="flex items-center gap-2">

          <Database
            size={13}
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
                ? 'Retrieving data...'
                : 'Connected to Supabase'}
          </span>

        </div>

        {lastUpdated && (
          <span>
            Last updated:{' '}
            {lastUpdated.toLocaleTimeString()}
          </span>
        )}

      </div>

    </div>
  )
}