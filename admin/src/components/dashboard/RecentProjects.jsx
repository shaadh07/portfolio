
import { useState } from 'react'

import {
  Link,
  generatePath,
  useNavigate,
} from 'react-router-dom'

import {
  FolderOpen,
  FolderKanban,
  ArrowRight,
  Pencil,
  Plus,
  Star,
  AlertCircle,
} from 'lucide-react'

import Card, {
  CardHeader,
  CardContent,
} from '../ui/Card'

import Badge from '../ui/Badge'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'

import { ROUTES } from '../../constants/routes'
import { formatDate } from '../../utils/formatters'

function ProjectThumbnail({ src, title }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control border border-white/60 bg-white/40 text-secondary">

        <FolderKanban
          size={21}
          strokeWidth={1.8}
          aria-hidden="true"
        />

      </div>
    )
  }

  return (
    <img
      src={src}
      alt={`${title} cover`}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-12 w-12 shrink-0 rounded-control border border-white/70 object-cover"
    />
  )
}

export default function RecentProjects({
  projects = [],
  loading = false,
  error = '',
  onRetry,
}) {
  const navigate = useNavigate()

  return (
    <Card>

      {/* Section Header */}

      <CardHeader className="flex flex-wrap items-center justify-between gap-3">

        <div>

          <h2 className="text-base font-semibold text-foreground">
            Recent projects
          </h2>

          <p className="mt-1 text-sm text-muted">
            Your recently updated portfolio projects.
          </p>

        </div>

        <Link
          to={ROUTES.PROJECTS}
          className="inline-flex items-center gap-2 text-xs font-medium text-secondary transition-colors hover:text-foreground"
        >
          View all

          <ArrowRight
            size={15}
            aria-hidden="true"
          />

        </Link>

      </CardHeader>

      <CardContent>

        {/* Loading State */}

        {loading ? (
          <div
            role="status"
            className="space-y-4"
          >

            <span className="sr-only">
              Loading recent projects
            </span>

            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse items-center gap-3"
              >

                <div className="h-12 w-12 shrink-0 rounded-control bg-surface-muted" />

                <div className="flex-1 space-y-2">

                  <div className="h-3 w-1/2 rounded bg-surface-muted" />

                  <div className="h-3 w-1/3 rounded bg-surface-muted" />

                </div>

                <div className="h-6 w-16 rounded-full bg-surface-muted" />

              </div>
            ))}

          </div>

        /* Error State */

        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 py-8 text-center"
          >

            <AlertCircle
              size={28}
              className="text-danger"
              aria-hidden="true"
            />

            <p className="text-sm font-medium text-danger">
              {error}
            </p>

            {onRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
              >
                Try again
              </Button>
            )}

          </div>

        /* Empty State */

        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No projects yet"
            description="Create your first project to start building your portfolio."
            actionLabel="Create project"
            actionIcon={Plus}
            onAction={() =>
              navigate(ROUTES.PROJECT_CREATE)
            }
          />

        /* Project List */

        ) : (
          <div className="divide-y divide-border">

            {projects.map((project) => (
              <div
                key={project.id}
                className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0"
              >

                <ProjectThumbnail
                  key={project.cover_image_url || 'fallback'}
                  src={project.cover_image_url}
                  title={project.title}
                />

                <div className="min-w-0 flex-1">

                  <div className="flex items-center gap-2">

                    <p className="truncate text-sm font-medium text-foreground">
                      {project.title}
                    </p>

                    {project.is_featured && (
                      <Star
                        size={14}
                        className="shrink-0 text-warning"
                        aria-label="Marked as featured"
                      />
                    )}

                  </div>

                  <p className="mt-1 truncate text-xs text-muted">
                    {project.project_type ||
                      project.subtitle ||
                      'Portfolio project'}
                  </p>

                  <p className="mt-1 text-[11px] text-muted">
                    Updated {formatDate(project.updated_at)}
                  </p>

                </div>

                <Badge
                  variant={
                    project.is_published
                      ? 'success'
                      : 'default'
                  }
                  dot
                >
                  {project.is_published
                    ? 'Published'
                    : 'Draft'}
                </Badge>

                <Link
                  to={generatePath(
                    ROUTES.PROJECT_EDIT,
                    { id: project.id }
                  )}
                  title={`Edit ${project.title}`}
                  aria-label={`Edit ${project.title}`}
                  className="
                    flex h-9 w-9 shrink-0
                    items-center justify-center
                    rounded-control text-muted
                    transition-colors
                    hover:bg-white/70
                    hover:text-foreground
                  "
                >

                  <Pencil
                    size={16}
                    aria-hidden="true"
                  />

                </Link>

              </div>
            ))}

          </div>
        )}

      </CardContent>

    </Card>
  )
}
