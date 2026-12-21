import { Star } from 'lucide-react'

import ProjectActions from './ProjectActions'
import ProjectThumbnail from './ProjectThumbnail'
import ProjectStatusBadge from './ProjectStatusBadge'

import { formatDate } from '../../../utils/formatters'

/* ========================================
   PROJECT CARD
======================================== */

export default function ProjectCard({
  project,
  onChanged,
}) {
  return (
    <article
      className="
        flex h-full min-w-0 flex-col
        rounded-panel
        border border-border
        bg-white/[0.025]
        p-3.5 shadow-panel
        transition-colors duration-100
        hover:bg-white/[0.045]
        hover:border-border-strong
        focus-within:border-border-strong
      "
    >

      {/* Project Information */}

      <div className="flex items-start gap-3">

        <ProjectThumbnail
          src={project.coverImageSrc}
          title={project.title}
          className="h-14 w-18"
        />

        <div className="min-w-0 flex-1">

          <h3
            className="
              line-clamp-2 break-words
              text-sm font-semibold
              leading-relaxed
              text-foreground
            "
            title={project.title}
          >
            {project.title}
          </h3>

          {project.project_type && (
            <p
              className="
                mt-1 truncate
                text-xs text-secondary
              "
            >
              {project.project_type}
            </p>
          )}

          {project.subtitle && (
            <p
              className="
                mt-1 line-clamp-2
                break-words text-xs
                text-muted
              "
            >
              {project.subtitle}
            </p>
          )}

        </div>

      </div>

      {/* Project Status */}

      <div
        className="
          mt-3 mb-3
          flex flex-wrap
          items-center gap-2.5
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
              size={13}
              fill="currentColor"
              strokeWidth={1.7}
              aria-hidden="true"
            />

            Featured

          </span>
        )}

      </div>

      {/* Footer and Actions */}

      <div
        className="
          mt-auto flex flex-wrap
          items-center justify-between
          gap-3 border-t
          border-border pt-3
        "
      >

        <p className="text-[11px] text-muted">
          Updated {formatDate(project.updated_at)}
        </p>

        <ProjectActions
          project={project}
          onChanged={onChanged}
        />

      </div>

    </article>
  )
}