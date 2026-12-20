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

/* Project Thumbnail */

function ProjectThumbnail({ src, title }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div
        className="
          flex h-9 w-9 shrink-0
          items-center justify-center
          rounded-control
          border border-white/[0.08]
          bg-white/[0.05]
          text-secondary
        "
      >

        <FolderKanban
          size={17}
          strokeWidth={1.7}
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
      className="
        h-9 w-9 shrink-0
        rounded-control
        border border-border
        object-cover
      "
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

      <CardHeader
        className="
          flex flex-wrap items-center
          justify-between gap-3
        "
      >

        <h2 className="text-sm font-bold text-foreground">
          Recent projects
        </h2>

        <Link
          to={ROUTES.PROJECTS}
          className="
            inline-flex items-center gap-2
            text-xs font-semibold
            text-muted transition-colors
            hover:text-foreground
          "
        >

          View all

          <ArrowRight
            size={14}
            strokeWidth={1.7}
            aria-hidden="true"
          />

        </Link>

      </CardHeader>

      <CardContent>

        {/* Loading State */}

        {loading ? (
          <div
            role="status"
            className="space-y-3"
          >

            <span className="sr-only">
              Loading recent projects
            </span>

            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="
                  flex animate-pulse
                  items-center gap-3
                "
              >

                <div
                  className="
                    h-9 w-9 shrink-0
                    rounded-control
                    bg-white/5
                  "
                />

                <div
                  className="
                    h-3 w-1/2 flex-1
                    rounded bg-white/5
                  "
                />

                <div
                  className="
                    h-6 w-16 shrink-0
                    rounded-md bg-white/5
                  "
                />

              </div>
            ))}

          </div>

        /* Error State */

        ) : error ? (

          <div
            role="alert"
            className="
              flex flex-col items-center
              gap-3 py-6 text-center
            "
          >

            <AlertCircle
              size={24}
              className="text-danger"
              aria-hidden="true"
            />

            <p className="text-xs font-medium text-danger">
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
                className="
                  flex items-center gap-3
                  py-3 first:pt-0 last:pb-0
                "
              >

                {/* Project Thumbnail */}

                <ProjectThumbnail
                  key={project.cover_image_url || 'fallback'}
                  src={project.cover_image_url}
                  title={project.title}
                />

                {/* Project Title */}

                <div className="min-w-0 flex-1">

                  <div className="flex items-center gap-2">

                    <p
                      title={project.title}
                      className="
                        truncate text-xs
                        font-semibold
                        text-foreground
                        sm:text-sm
                      "
                    >
                      {project.title}
                    </p>

                    {project.is_featured && (
                      <Star
                        size={13}
                        strokeWidth={1.8}
                        className="shrink-0 text-warning"
                        aria-label="Featured project"
                      />
                    )}

                  </div>

                </div>

                {/* Project Status */}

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

                {/* Edit Project */}

                <Link
                  to={generatePath(
                    ROUTES.PROJECT_EDIT,
                    { id: project.id }
                  )}
                  title={`Edit ${project.title}`}
                  aria-label={`Edit ${project.title}`}
                  className="
                    flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-control
                    text-muted
                    transition-colors duration-200
                    hover:bg-white/10
                    hover:text-foreground
                  "
                >

                  <Pencil
                    size={15}
                    strokeWidth={1.7}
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