import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  FolderKanban,
  Globe,
  FileText,
  Star,
  Plus,
  RefreshCw,
  AlertCircle,
  Database,
  SearchX,
  RotateCcw,
} from 'lucide-react'

import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'

import Card, {
  CardHeader,
} from '../../components/ui/Card'

import EmptyState from '../../components/ui/EmptyState'
import StatCard from '../../components/dashboard/StatCard'

import ProjectTable from '../../components/projects/list/ProjectTable'
import ProjectCard from '../../components/projects/list/ProjectCard'
import ProjectListSkeleton from '../../components/projects/list/ProjectListSkeleton'
import ProjectFilters from '../../components/projects/list/ProjectFilters'

import useProjects from '../../hooks/useProjects'

import { ROUTES } from '../../constants/routes'

/* ========================================
   PROJECT STATISTICS
======================================== */

const statistics = [
  {
    key: 'totalProjects',
    title: 'Total projects',
    icon: FolderKanban,
  },
  {
    key: 'publishedProjects',
    title: 'Published',
    icon: Globe,
  },
  {
    key: 'draftProjects',
    title: 'Drafts',
    icon: FileText,
  },
  {
    key: 'featuredProjects',
    title: 'Featured',
    icon: Star,
  },
]

/* ========================================
   DEFAULT FILTERS
======================================== */

const DEFAULT_FILTERS = {
  search: '',
  status: 'all',
  featured: 'all',
  sort: 'updated-desc',
}

/* ========================================
   PROJECTS PAGE
======================================== */

export default function Projects() {
  const navigate = useNavigate()

  const [filters, setFilters] = useState(
    DEFAULT_FILTERS
  )

  const {
    projects,
    counts,
    loading,
    error,
    lastUpdated,
    refresh,
    hasActiveFilters,
    resultCount,
  } = useProjects(filters)

  /* ========================================
     EVENT HANDLERS
  ======================================== */

  function handleCreateProject() {
    navigate(ROUTES.PROJECT_CREATE)
  }

  function handleFilterChange(key, value) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }))
  }

  function handleResetFilters() {
    setFilters({ ...DEFAULT_FILTERS })
  }

  /* ========================================
     PAGE LAYOUT
  ======================================== */

  return (
    <div
      className="
        grid min-w-0
        grid-cols-1 gap-6
      "
    >

      {/* Page Header */}

      <PageHeader
        title="Projects"
        className="
          mb-0!
          w-full flex-row!
          items-center!
          justify-between!
          gap-4!
        "
        actions={
          <Button
            size="sm"
            icon={Plus}
            onClick={handleCreateProject}
            className="
              shrink-0 whitespace-nowrap
              transition-[background-color,transform]
              duration-100
              active:scale-[0.98]
              motion-reduce:transform-none
            "
          >
            Add project
          </Button>
        }
      />

      {/* ====================================
          PROJECT STATISTICS
      ==================================== */}

      <section
        aria-label="Project statistics"
        className="
          grid min-w-0
          grid-cols-1 gap-4
          sm:grid-cols-2
          xl:grid-cols-4
        "
      >

        {statistics.map((stat) => (
          <StatCard
            key={stat.key}
            title={stat.title}
            value={
              error && !lastUpdated
                ? null
                : counts[stat.key]
            }
            icon={stat.icon}
            loading={
              loading && !lastUpdated
            }
          />
        ))}

      </section>

      {/* ====================================
          PROJECT LISTING
      ==================================== */}

      <Card className="min-w-0 overflow-hidden">

        {/* Listing Header */}

        <CardHeader
          className="
            px-4! py-3!
          "
        >

          <div
            className="
              flex flex-wrap
              items-center justify-between
              gap-3
            "
          >

            <h2
              className="
                text-sm font-semibold
                text-foreground
              "
            >
              All projects
            </h2>

            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              loading={loading}
              onClick={refresh}
              className="
                bg-white/[0.035]!
                text-secondary
                transition-colors duration-100
                hover:bg-white/[0.09]!
                hover:text-foreground
                hover:border-border-strong
              "
            >
              Refresh
            </Button>

          </div>

        </CardHeader>

        {/* Search and Filters */}

        <ProjectFilters
          search={filters.search}
          status={filters.status}
          featured={filters.featured}
          sort={filters.sort}
          onSearchChange={(value) =>
            handleFilterChange('search', value)
          }
          onStatusChange={(value) =>
            handleFilterChange('status', value)
          }
          onFeaturedChange={(value) =>
            handleFilterChange('featured', value)
          }
          onSortChange={(value) =>
            handleFilterChange('sort', value)
          }
          onReset={handleResetFilters}
        />

        {/* ==================================
            LOADING STATE
        ================================== */}

        {loading ? (

          <ProjectListSkeleton rows={5} />

        ) : error ? (

          /* Error State */

          <div
            role="alert"
            className="
              flex flex-col items-center
              px-6 py-10 text-center
            "
          >

            <div
              className="
                mb-3 flex h-12 w-12
                items-center justify-center
                rounded-panel bg-danger-light
              "
            >

              <AlertCircle
                size={23}
                className="text-danger"
                aria-hidden="true"
              />

            </div>

            <h3 className="font-semibold text-foreground">
              Unable to load projects
            </h3>

            <p className="mt-2 max-w-sm text-xs text-muted">
              {error}
            </p>

            <Button
              className="mt-4"
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={refresh}
            >
              Try again
            </Button>

          </div>

        ) : projects.length === 0 ? (

          /* Empty States */

          counts.totalProjects === 0 ? (

            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              actionLabel="Create project"
              actionIcon={Plus}
              onAction={handleCreateProject}
            />

          ) : (

            <EmptyState
              icon={SearchX}
              title="No matching projects"
              actionLabel="Reset filters"
              actionIcon={RotateCcw}
              onAction={handleResetFilters}
            />

          )

        ) : (

          /* Project Records */

          <>

            {/* Desktop Project Table */}

            <ProjectTable
              projects={projects}
              onChanged={refresh}
            />

            {/* Mobile and Tablet Cards */}

            <div
              className="
                grid grid-cols-1
                gap-3 p-4
                sm:grid-cols-2
                lg:hidden
              "
            >

              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onChanged={refresh}
                />
              ))}

            </div>

          </>

        )}

        {/* ==================================
            LISTING FOOTER
        ================================== */}

        {!loading && !error && (
          <div
            className="
              flex flex-wrap
              items-center justify-between
              gap-2 border-t border-border
              px-4 py-3
            "
          >

            <p
              aria-live="polite"
              className="
                text-xs text-muted
                tabular-nums
              "
            >
              Showing {resultCount} of{' '}
              {counts.totalProjects}{' '}
              {counts.totalProjects === 1
                ? 'project'
                : 'projects'}
            </p>

            {hasActiveFilters && (
              <span className="text-xs text-muted">
                Filters applied
              </span>
            )}

          </div>
        )}

      </Card>

      {/* ====================================
          DATABASE CONNECTION STATUS
      ==================================== */}

      <div
        className="
          -mt-2 flex flex-wrap
          items-center justify-between
          gap-2 text-[11px] text-muted
        "
      >

        <div
          role="status"
          className="flex items-center gap-2"
        >

          <Database
            size={13}
            className={
              loading
                ? 'text-muted'
                : error
                  ? 'text-danger'
                  : 'text-success'
            }
            aria-hidden="true"
          />

          {loading
            ? 'Retrieving project data...'
            : error
              ? 'Project data unavailable'
              : 'Connected to Supabase'}

        </div>

        {lastUpdated && (
          <span className="tabular-nums">

            Last refreshed:{' '}

            {lastUpdated.toLocaleTimeString(
              'en-GB',
              {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              }
            )}

          </span>
        )}

      </div>

    </div>
  )
}