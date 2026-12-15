
import {
  Search,
  X,
  RotateCcw,
} from 'lucide-react'

import Button from '../../ui/Button'

import {
  PUBLISH_STATUSES,
  FEATURED_FILTERS,
  PROJECT_SORT_OPTIONS,
} from '../../../constants/project'

/* ==========================================
   Shared Select Styling
========================================== */

const selectClassName = `
  h-10 w-full
  rounded-control
  border border-border
  glass-input px-3
  text-sm text-foreground
  outline-none
  transition-colors
  focus:border-primary
  focus:ring-2
  focus:ring-primary/15
`

/* ==========================================
   Project Filters
========================================== */

export default function ProjectFilters({
  search = '',
  status = 'all',
  featured = 'all',
  sort = 'updated-desc',
  onSearchChange,
  onStatusChange,
  onFeaturedChange,
  onSortChange,
  onReset,
}) {
  const canReset =
    search !== '' ||
    status !== 'all' ||
    featured !== 'all' ||
    sort !== 'updated-desc'

  return (
    <div
      className="
        space-y-4 border-b
        border-border p-4 sm:p-5
      "
    >
      <div
        className="
          grid grid-cols-1
          gap-3 sm:grid-cols-2
          2xl:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr]
        "
      >
        {/* Search */}

        <div className="min-w-0">
          <label
            htmlFor="project-search"
            className="
              mb-1.5 block text-xs
              font-medium text-secondary
            "
          >
            Search projects
          </label>

          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="
                pointer-events-none
                absolute left-3 top-1/2
                -translate-y-1/2 text-muted
              "
            />

            <input
              id="project-search"
              type="text"
              value={search}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              placeholder="Search projects..."
              className="
                h-10 w-full rounded-control
                border border-border
                glass-input pl-10 pr-10
                text-sm text-foreground
                outline-none
                placeholder:text-muted
                transition-colors
                focus:border-primary
                focus:ring-2
                focus:ring-primary/15
              "
            />

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                title="Clear search"
                onClick={() => onSearchChange('')}
                className="
                  absolute right-2 top-1/2
                  flex h-7 w-7
                  -translate-y-1/2
                  items-center justify-center
                  rounded-control text-muted
                  hover:bg-surface-muted
                  hover:text-foreground
                "
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Publishing status */}

        <div className="min-w-0">
          <label
            htmlFor="project-status-filter"
            className="
              mb-1.5 block text-xs
              font-medium text-secondary
            "
          >
            Publishing status
          </label>

          <select
            id="project-status-filter"
            value={status}
            onChange={(event) =>
              onStatusChange(event.target.value)
            }
            className={selectClassName}
          >
            {PUBLISH_STATUSES.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Featured filter */}

        <div className="min-w-0">
          <label
            htmlFor="project-featured-filter"
            className="
              mb-1.5 block text-xs
              font-medium text-secondary
            "
          >
            Featured
          </label>

          <select
            id="project-featured-filter"
            value={featured}
            onChange={(event) =>
              onFeaturedChange(event.target.value)
            }
            className={selectClassName}
          >
            {FEATURED_FILTERS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Sorting */}

        <div className="min-w-0">
          <label
            htmlFor="project-sort"
            className="
              mb-1.5 block text-xs
              font-medium text-secondary
            "
          >
            Sort by
          </label>

          <select
            id="project-sort"
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value)
            }
            className={selectClassName}
          >
            {PROJECT_SORT_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reset filters */}

      {canReset && (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            onClick={onReset}
          >
            Reset filters
          </Button>
        </div>
      )}
    </div>
  )
}
