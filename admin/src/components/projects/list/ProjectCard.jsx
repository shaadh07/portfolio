
import { Star } from 'lucide-react'

import ProjectActions from './ProjectActions'
import ProjectThumbnail from './ProjectThumbnail'
import ProjectStatusBadge from './ProjectStatusBadge'

import { formatDate } from '../../../utils/formatters'

export default function ProjectCard({
  project,
  onChanged,
}) {
  return (
    <article
      className="
        glass-panel
        min-w-0 rounded-panel p-4
        transition-shadow duration-300
        hover:shadow-dropdown
      "
    >
      {/* Project information */}

      <div className="flex items-start gap-3">
        <ProjectThumbnail
          src={project.coverImageSrc}
          title={project.title}
        />

        <div className="min-w-0 flex-1">
          <h3
            className="
              truncate text-sm
              font-semibold text-foreground
            "
            title={project.title}
          >
            {project.title}
          </h3>

          <p
            className="
              mt-1 truncate
              text-xs text-secondary
            "
          >
            {project.project_type ||
              'Uncategorized'}
          </p>

          <p
            className="
              mt-1 line-clamp-2
              break-words text-xs
              text-muted
            "
          >
            {project.subtitle ||
              project.slug ||
              'No description'}
          </p>
        </div>
      </div>

      {/* Project status */}

      <div
        className="
          mt-4 flex flex-wrap
          items-center gap-3
        "
      >
        <ProjectStatusBadge
          isPublished={project.is_published}
        />

        {project.is_featured && (
          <span
            className="
              inline-flex items-center
              gap-1.5 text-xs
              font-medium text-warning
            "
          >
            <Star
              size={14}
              fill="currentColor"
              aria-hidden="true"
            />

            Featured
          </span>
        )}
      </div>

      {/* Footer and actions */}

      <div
        className="
          mt-4 flex flex-wrap
          items-center justify-between
          gap-3 border-t
          border-border pt-3
        "
      >
        <p className="text-xs text-muted">
          Updated {formatDate(project.updated_at)}
        </p>

        <ProjectActions
          project={project}
          onChanged={onChanged}
          showLabel
        />
      </div>
    </article>
  )
}
