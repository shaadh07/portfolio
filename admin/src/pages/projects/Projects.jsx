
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

/* ==========================================
   Project Statistics Configuration
========================================== */

const statistics = [
  {
    key: 'totalProjects',
    title: 'Total projects',
    description: 'All portfolio projects',
    icon: FolderKanban,
  },
  {
    key: 'publishedProjects',
    title: 'Published',
    description: 'Visible on your portfolio',
    icon: Globe,
  },
  {
    key: 'draftProjects',
    title: 'Drafts',
    description: 'Unpublished projects',
    icon: FileText,
  },
  {
    key: 'featuredProjects',
    title: 'Featured',
    description: 'Selected homepage projects',
    icon: Star,
  },
]

/* ==========================================
   Default Filters
========================================== */

const DEFAULT_FILTERS = {
  search: '',
  status: 'all',
  featured: 'all',
  sort: 'updated-desc',
}

/* ==========================================
   Projects Page
========================================== */

export default function Projects() {
  const navigate = useNavigate()

  /* Filter state */

  const [filters, setFilters] = useState(
    DEFAULT_FILTERS
  )

  /* Project data */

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
     Event Handlers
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
     Page Interface
  ======================================== */

  return (
    <div className="min-w-0">

      {/* Page header */}

      <PageHeader
        title="Projects"
        description="Create, organize and publish your portfolio projects."
        actions={
          <Button
            icon={Plus}
            onClick={handleCreateProject}
          >
            Add project
          </Button>
        }
      />

      {/* Project statistics */}

      <div
        className="
          mb-6 grid grid-cols-1
          gap-4 sm:grid-cols-2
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
            description={stat.description}
            icon={stat.icon}
            loading={loading && !lastUpdated}
          />
        ))}
      </div>

      {/* Projects listing */}

      <Card className="min-w-0 overflow-hidden">

        {/* Listing header */}

        <CardHeader>
          <div
            className="
              flex flex-wrap
              items-center justify-between
              gap-3
            "
          >
            <div>
              <h2
                className="
                  text-base font-semibold
                  text-foreground
                "
              >
                All projects
              </h2>

              <p className="mt-1 text-sm text-muted">
                Manage your portfolio projects.
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              loading={loading}
              onClick={refresh}
            >
              Refresh
            </Button>
          </div>
        </CardHeader>

        {/* Search and filter controls */}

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

        {/* Loading state */}

        {loading ? (
          <ProjectListSkeleton rows={5} />

        ) : error ? (

          /* Error state */

          <div
            role="alert"
            className="
              flex flex-col items-center
              px-6 py-14 text-center
            "
          >
            <div
              className="
                mb-4 flex h-14 w-14
                items-center justify-center
                rounded-panel bg-danger-light
              "
            >
              <AlertCircle
                size={26}
                className="text-danger"
              />
            </div>

            <h3
              className="
                font-semibold
                text-foreground
              "
            >
              Unable to load projects
            </h3>

            <p
              className="
                mt-2 max-w-sm
                text-sm text-muted
              "
            >
              {error}
            </p>

            <Button
              className="mt-5"
              variant="outline"
              icon={RefreshCw}
              onClick={refresh}
            >
              Try again
            </Button>
          </div>

        ) : projects.length === 0 ? (

          /* Empty and no-results states */

          counts.totalProjects === 0 ? (

            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create your first project to start building your portfolio."
              actionLabel="Create project"
              actionIcon={Plus}
              onAction={handleCreateProject}
            />

          ) : (

            <EmptyState
              icon={SearchX}
              title="No matching projects"
              description="Try changing your search terms or filters to find the projects you are looking for."
              actionLabel="Reset filters"
              actionIcon={RotateCcw}
              onAction={handleResetFilters}
            />

          )

        ) : (

          /* Project records */

          <>
            {/* Desktop table */}

            <ProjectTable 
            projects={projects} 
            onChanged={refresh} />

            {/* Mobile and tablet cards */}

            <div
              className="
                grid grid-cols-1
                gap-4 p-4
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

        {/* Listing footer */}

        {!loading && !error && (
          <div
            className="
              flex flex-wrap
              items-center justify-between
              gap-2 border-t
              border-border px-5 py-4
            "
          >
            <p
              aria-live="polite"
              className="text-xs text-muted"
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

      {/* Database connection status */}

      <div
        className="
          mt-4 flex flex-wrap
          items-center justify-between
          gap-2 text-xs text-muted
        "
      >
        <div
          role="status"
          className="flex items-center gap-2"
        >
          <Database
            size={14}
            className={
              loading
                ? 'text-muted'
                : error
                  ? 'text-danger'
                  : 'text-success'
            }
          />

          {loading
            ? 'Retrieving project data...'
            : error
              ? 'Project data unavailable'
              : 'Connected to Supabase'}
        </div>

        {lastUpdated && (
          <span>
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
