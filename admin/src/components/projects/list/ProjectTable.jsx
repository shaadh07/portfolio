
import { Star } from 'lucide-react'

import ProjectActions from './ProjectActions'
import ProjectThumbnail from './ProjectThumbnail'
import ProjectStatusBadge from './ProjectStatusBadge'

import { formatDate } from '../../../utils/formatters'

const columns = [
  'Project',
  'Type',
  'Status',
  'Featured',
  'Updated',
  'Actions',
]

export default function ProjectTable({
  projects = [],
  onChanged,
}) {
  return (
    <div className="hidden overflow-x-auto lg:block">
      <table
        aria-label="Portfolio projects"
        className="
          w-full min-w-[800px]
          border-collapse text-left text-sm
        "
      >
        <thead
          className="
            border-b border-border
            bg-surface-muted
          "
        >
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className={`
                  whitespace-nowrap
                  px-5 py-3
                  text-xs font-medium text-muted
                  ${
                    column === 'Actions'
                      ? 'text-right'
                      : ''
                  }
                `}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {projects.map((project) => (
            <tr
              key={project.id}
              className="
                transition-colors
                hover:bg-surface-muted/50
              "
            >
              {/* Project information */}

              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <ProjectThumbnail
                    src={project.coverImageSrc}
                    title={project.title}
                  />

                  <div className="min-w-0 max-w-56">
                    <p
                      className="
                        truncate font-medium
                        text-foreground
                      "
                      title={project.title}
                    >
                      {project.title}
                    </p>

                    <p
                      className="
                        mt-1 truncate
                        text-xs text-muted
                      "
                      title={project.subtitle || project.slug}
                    >
                      {project.subtitle ||
                        project.slug ||
                        'No description'}
                    </p>
                  </div>
                </div>
              </td>

              {/* Project type */}

              <td
                className="
                  whitespace-nowrap
                  px-5 py-4 text-secondary
                "
              >
                {project.project_type || '—'}
              </td>

              {/* Publishing status */}

              <td className="px-5 py-4">
                <ProjectStatusBadge
                  isPublished={project.is_published}
                />
              </td>

              {/* Featured status */}

              <td className="px-5 py-4">
                {project.is_featured ? (
                  <span
                    className="
                      inline-flex items-center gap-1.5
                      whitespace-nowrap
                      text-xs font-medium
                      text-warning
                    "
                  >
                    <Star
                      size={15}
                      fill="currentColor"
                      aria-hidden="true"
                    />
                    Featured
                  </span>
                ) : (
                  <span
                    className="
                      inline-flex items-center gap-1.5
                      whitespace-nowrap
                      text-xs text-muted
                    "
                  >
                    <Star
                      size={15}
                      aria-hidden="true"
                    />
                    Not featured
                  </span>
                )}
              </td>

              {/* Last updated */}

              <td
                className="
                  whitespace-nowrap
                  px-5 py-4 text-secondary
                "
              >
                {formatDate(project.updated_at)}
              </td>

              {/* Project actions */}

              <td className="px-5 py-4">
                <div className="flex justify-end">
                  <ProjectActions 
                  project={project} 
                  onChanged={onChanged} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
