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

/* ========================================
   SHARED FIELD STYLING
======================================== */

const fieldClassName = `
  h-9 w-full
  rounded-control
  border border-border
  bg-black/10
  text-xs text-foreground
  outline-none
  transition-colors duration-100

  hover:bg-white/[0.045]
  hover:border-border-strong

  focus:bg-white/[0.06]
  focus:border-info
  focus:ring-2
  focus:ring-info/10
`

const selectClassName = `
  ${fieldClassName}
  cursor-pointer px-3
`

const labelClassName = `
  mb-1.5 block
  text-xs font-medium
  text-secondary
`

/* ========================================
   PROJECT FILTERS
======================================== */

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
        space-y-3
        border-b border-border
        px-4 py-3.5
      "
    >

      {/* Filter Grid */}

      <div
        className="
          grid grid-cols-1
          items-end gap-3
          sm:grid-cols-2
          xl:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr]
        "
      >

        {/* Search Projects */}

        <div className="min-w-0">

          <label
            htmlFor="project-search"
            className={labelClassName}
          >
            Search projects
          </label>

          <div className="relative group">

            <Search
              size={15}
              strokeWidth={1.7}
              aria-hidden="true"
              className="
                pointer-events-none
                absolute left-3 top-1/2
                -translate-y-1/2
                text-muted
                transition-colors duration-100
                group-focus-within:text-info
              "
            />

            <input
              id="project-search"
              type="text"
              value={search}
              autoComplete="off"
              placeholder="Search projects..."
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              className={`
                ${fieldClassName}
                pl-9 pr-9
                placeholder:text-muted
              `}
            />

            {/* Clear Search */}

            {search && (
              <button
                type="button"
                aria-label="Clear search"
                title="Clear search"
                onClick={() =>
                  onSearchChange('')
                }
                className="
                  absolute right-2 top-1/2
                  flex h-6 w-6
                  -translate-y-1/2
                  items-center justify-center
                  rounded-md text-muted
                  transition-colors duration-100
                  hover:bg-white/[0.08]
                  hover:text-foreground
                "
              >

                <X
                  size={14}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />

              </button>
            )}

          </div>

        </div>

        {/* Publishing Status */}

        <div className="min-w-0">

          <label
            htmlFor="project-status-filter"
            className={labelClassName}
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

        {/* Featured Filter */}

        <div className="min-w-0">

          <label
            htmlFor="project-featured-filter"
            className={labelClassName}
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

        {/* Sort Projects */}

        <div className="min-w-0">

          <label
            htmlFor="project-sort"
            className={labelClassName}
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

      {/* Reset Filters */}

      {canReset && (
        <div
          className="
            flex items-center
            justify-end
          "
        >

          <Button
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            onClick={onReset}
            className="
              transition-colors duration-100
              hover:bg-white/[0.07]!
              hover:text-foreground
            "
          >
            Reset filters
          </Button>

        </div>
      )}

    </div>
  )
}