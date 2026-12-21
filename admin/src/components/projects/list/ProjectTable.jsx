import { Star } from 'lucide-react'

import ProjectActions from './ProjectActions'
import ProjectThumbnail from './ProjectThumbnail'
import ProjectStatusBadge from './ProjectStatusBadge'

import { formatDate } from '../../../utils/formatters'

/* ========================================
   TABLE COLUMNS
======================================== */

const columns = [
  'Project',
  'Type',
  'Status',
  'Featured',
  'Updated',
  'Actions',
]

/* ========================================
   PROJECT TABLE
======================================== */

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

        {/* Table Header */}

        <thead
          className="
            border-y border-border
            bg-black/15
          "
        >

          <tr>

            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className={`
                  whitespace-nowrap
                  px-4 py-3
                  text-xs font-semibold
                  text-secondary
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

        {/* Table Body */}

        <tbody className="divide-y divide-border">

          {projects.map((project) => (
            <tr
              key={project.id}
              className="
                transition-colors duration-100
                hover:bg-white/[0.045]
                focus-within:bg-white/[0.045]
              "
            >

              {/* Project Information */}

              <td className="w-[38%] px-4 py-3.5">

                <div className="flex items-center gap-3">

                  <ProjectThumbnail
                    src={project.coverImageSrc}
                    title={project.title}
                  />

                  <div className="min-w-0 flex-1">

                    <p
                      className="
                        line-clamp-2 break-words
                        text-sm font-semibold
                        leading-relaxed
                        text-foreground
                      "
                      title={project.title}
                    >
                      {project.title}
                    </p>

                    {project.subtitle && (
                      <p
                        className="
                          mt-1 line-clamp-1
                          text-xs text-muted
                        "
                        title={project.subtitle}
                      >
                        {project.subtitle}
                      </p>
                    )}

                  </div>

                </div>

              </td>

              {/* Project Type */}

              <td
                className="
                  whitespace-nowrap
                  px-4 py-3.5
                  text-xs text-secondary
                "
              >
                {project.project_type || '—'}
              </td>

              {/* Publishing Status */}

              <td className="px-4 py-3.5">

                <ProjectStatusBadge
                  isPublished={project.is_published}
                />

              </td>

              {/* Featured Status */}

              <td className="px-4 py-3.5">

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
                      size={14}
                      fill="currentColor"
                      strokeWidth={1.7}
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
                      size={14}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />

                    Not featured

                  </span>

                )}

              </td>

              {/* Last Updated */}

              <td
                className="
                  whitespace-nowrap
                  px-4 py-3.5
                  text-xs text-secondary
                  tabular-nums
                "
              >
                {formatDate(project.updated_at)}
              </td>

              {/* Project Actions */}

              <td className="px-4 py-3.5">

                <div className="flex justify-end">

                  <ProjectActions
                    project={project}
                    onChanged={onChanged}
                  />

                </div>

              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  )
}