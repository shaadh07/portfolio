import { Fragment, useState } from 'react'

import {
  UserRound,
  Monitor,
  Smartphone,
  Tablet,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Users,
} from 'lucide-react'

import Card, {
  CardHeader,
  CardContent,
} from '../ui/Card'

import EmptyState from '../ui/EmptyState'
import Button from '../ui/Button'

const PAGE_SIZE = 10

const activityLabels = {
  page_view: 'Page viewed',
  project_click: 'Project opened',
  resume_click: 'Resume clicked',
  certificate_click: 'Certificate clicked',
}

const activityColors = {
  page_view: 'text-chart-views',
  project_click: 'text-chart-projects',
  resume_click: 'text-chart-resume',
  certificate_click: 'text-chart-certificates',
}

/* Date Formatting */

function formatDateTime(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/* Country Formatting */

function formatCountry(code) {
  if (
    typeof code !== 'string' ||
    !/^[A-Z]{2}$/.test(code) ||
    code === 'XX'
  ) {
    return 'Unknown'
  }

  try {
    const countryNames = new Intl.DisplayNames(
      ['en'],
      { type: 'region' }
    )

    return countryNames.of(code) || code
  } catch {
    return code
  }
}

/* Device Icon */

function DeviceIcon({ device }) {
  const Icon =
    device === 'Mobile'
      ? Smartphone
      : device === 'Tablet'
        ? Tablet
        : device === 'Desktop'
          ? Monitor
          : Users

  return (
    <Icon
      size={15}
      strokeWidth={1.7}
      className="shrink-0 text-secondary"
      aria-hidden="true"
    />
  )
}

/* Session Activity History */

function SessionHistory({ session }) {
  const activities = session.activities || []

  const recentActivities = [...activities]
    .reverse()
    .slice(0, 50)

  const statistics = [
    {
      label: 'Page views',
      value: session.pageViews,
      color: 'text-chart-views',
    },
    {
      label: 'Project clicks',
      value: session.projectClicks,
      color: 'text-chart-projects',
    },
    {
      label: 'Resume clicks',
      value: session.resumeClicks,
      color: 'text-chart-resume',
    },
    {
      label: 'Certificate clicks',
      value: session.certificateClicks,
      color: 'text-chart-certificates',
    },
  ]

  return (
    <div className="space-y-4 p-4">

      {/* Session Statistics */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

        {statistics.map(({ label, value, color }) => (
          <div
            key={label}
            className="
              rounded-control
              border border-white/[0.08]
              bg-white/[0.035]
              p-3
            "
          >

            <p className="text-[11px] font-medium text-muted">
              {label}
            </p>

            <p
              className={`
                mt-2 text-2xl font-medium
                tracking-tight tabular-nums
                ${color}
              `}
            >
              {value ?? '—'}
            </p>

          </div>
        ))}

      </div>

      {/* Activity Timeline */}

      <h3 className="text-xs font-bold text-foreground">
        Activity history
      </h3>

      <div className="max-h-72 space-y-1.5 overflow-y-auto">

        {recentActivities.map((activity, index) => (

          <div
            key={`${activity.time}-${index}`}
            className="
              flex flex-wrap items-center
              justify-between gap-3
              rounded-control
              border border-white/[0.05]
              bg-white/[0.025]
              px-3 py-2.5
              transition-colors
              hover:bg-white/[0.05]
            "
          >

            <div className="flex min-w-0 items-center gap-3">

              {/* Event Indicator */}

              <span
                aria-hidden="true"
                className={`
                  h-2 w-2 shrink-0
                  rounded-full bg-current
                  ${
                    activityColors[activity.type] ||
                    'text-muted'
                  }
                `}
              />

              {/* Activity Details */}

              <div className="min-w-0">

                <p className="text-xs font-semibold text-foreground">
                  {activityLabels[activity.type] ||
                    activity.type}
                </p>

                {(activity.label || activity.path) && (
                  <p className="mt-1 break-all text-[11px] text-muted">
                    {activity.label || activity.path}
                  </p>
                )}

              </div>

            </div>

            <span className="text-[11px] text-muted">
              {formatDateTime(activity.time)}
            </span>

          </div>

        ))}

        {!recentActivities.length && (
          <p className="py-3 text-xs text-muted">
            No activities recorded.
          </p>
        )}

      </div>

      {activities.length > 50 && (
        <p className="text-xs text-muted">
          Showing the latest 50 activities.
        </p>
      )}

    </div>
  )
}

/* Visitor Activity */

export default function VisitorActivity({
  sessions = [],
}) {
  const [page, setPage] = useState(0)

  const [expandedId, setExpandedId] = useState(null)

  const totalPages = Math.max(
    1,
    Math.ceil(sessions.length / PAGE_SIZE)
  )

  const currentPage = Math.min(
    page,
    totalPages - 1
  )

  const visibleSessions = sessions.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE
  )

  return (
    <Card>

      {/* Section Header */}

      <CardHeader
        className="
          flex items-center
          justify-between gap-3
        "
      >

        <h2 className="text-sm font-bold text-foreground">
          Visitor activity
        </h2>

        <span
          className="
            rounded-md bg-white/[0.06]
            px-2.5 py-1
            text-[11px] font-semibold
            text-secondary tabular-nums
          "
        >
          {sessions.length} sessions
        </span>

      </CardHeader>

      {/* Empty State */}

      {!sessions.length ? (

        <CardContent>

          <EmptyState
            icon={Users}
            title="No visitor sessions"
          />

        </CardContent>

      ) : (

        <>

          {/* Visitor Table */}

          <div className="overflow-x-auto">

            <table
              className="
                w-full min-w-[800px]
                text-left text-xs
              "
            >

              {/* Table Headings */}

              <thead
                className="
                  border-b border-border
                  bg-black/[0.08]
                "
              >

                <tr>

                  {[
                    'Session',
                    'Country',
                    'Device',
                    'Source',
                    'Last activity',
                    'Views',
                    'Details',
                  ].map((heading) => (

                    <th
                      key={heading}
                      scope="col"
                      className="
                        whitespace-nowrap
                        px-4 py-3
                        text-[11px] font-semibold
                        text-muted
                      "
                    >
                      {heading}
                    </th>

                  ))}

                </tr>

              </thead>

              {/* Visitor Rows */}

              <tbody className="divide-y divide-border">

                {visibleSessions.map((session) => {
                  const expanded =
                    expandedId === session.id

                  return (
                    <Fragment key={session.id}>

                      <tr
                        className={`
                          transition-colors
                          hover:bg-white/[0.04]
                          ${expanded ? 'bg-white/[0.03]' : ''}
                        `}
                      >

                        {/* Anonymous Session */}

                        <td className="px-4 py-3">

                          <div className="flex items-center gap-2.5">

                            <div
                              className="
                                flex h-8 w-8 shrink-0
                                items-center justify-center
                                rounded-full
                                border border-white/[0.08]
                                bg-white/[0.05]
                                text-secondary
                              "
                            >

                              <UserRound
                                size={15}
                                strokeWidth={1.7}
                                aria-hidden="true"
                              />

                            </div>

                            <span className="font-semibold text-foreground">

                              {session.id
                                .slice(0, 8)
                                .toUpperCase()}

                            </span>

                          </div>

                        </td>

                        {/* Country */}

                        <td
                          className="
                            whitespace-nowrap
                            px-4 py-3 text-secondary
                          "
                        >

                          {formatCountry(session.countryCode)}

                        </td>

                        {/* Device */}

                        <td className="px-4 py-3">

                          <div className="flex items-center gap-2">

                            <DeviceIcon device={session.device} />

                            <span className="text-secondary">
                              {session.device || 'Unknown'}
                            </span>

                          </div>

                        </td>

                        {/* Traffic Source */}

                        <td
                          title={session.source}
                          className="
                            max-w-40 truncate
                            px-4 py-3 text-secondary
                          "
                        >
                          {session.source || 'Unknown'}
                        </td>

                        {/* Last Activity */}

                        <td
                          className="
                            whitespace-nowrap
                            px-4 py-3
                            text-[11px] text-secondary
                            tabular-nums
                          "
                        >

                          {formatDateTime(session.lastSeen)}

                        </td>

                        {/* Page Views */}

                        <td
                          className="
                            px-4 py-3
                            font-semibold tabular-nums
                            text-chart-views
                          "
                        >
                          {session.pageViews}
                        </td>

                        {/* Expand Session */}

                        <td className="px-4 py-3">

                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-label={
                              expanded
                                ? 'Collapse session activity'
                                : 'Expand session activity'
                            }
                            onClick={() =>
                              setExpandedId(
                                expanded
                                  ? null
                                  : session.id
                              )
                            }
                            className="
                              flex h-8 w-8 items-center
                              justify-center
                              rounded-control
                              text-muted transition-colors
                              hover:bg-white/10
                              hover:text-foreground
                            "
                          >

                            <ChevronDown
                              size={16}
                              strokeWidth={1.8}
                              aria-hidden="true"
                              className={`
                                transition-transform duration-200
                                ${expanded ? 'rotate-180' : ''}
                              `}
                            />

                          </button>

                        </td>

                      </tr>

                      {/* Expanded Session Details */}

                      {expanded && (

                        <tr className="bg-black/[0.06]">

                          <td colSpan={7}>

                            <SessionHistory session={session} />

                          </td>

                        </tr>

                      )}

                    </Fragment>
                  )
                })}

              </tbody>

            </table>

          </div>

          {/* Pagination */}

          <div
            className="
              flex items-center justify-between
              gap-3 border-t border-border
              px-4 py-3
            "
          >

            <span className="text-[11px] text-muted">

              Page {currentPage + 1} of {totalPages}

            </span>

            <div className="flex items-center gap-2">

              <Button
                variant="outline"
                size="icon"
                icon={ChevronLeft}
                aria-label="Previous page"
                disabled={currentPage === 0}
                onClick={() => {
                  setExpandedId(null)
                  setPage(currentPage - 1)
                }}
              />

              <Button
                variant="outline"
                size="icon"
                icon={ChevronRight}
                aria-label="Next page"
                disabled={currentPage >= totalPages - 1}
                onClick={() => {
                  setExpandedId(null)
                  setPage(currentPage + 1)
                }}
              />

            </div>

          </div>

        </>

      )}

    </Card>
  )
}