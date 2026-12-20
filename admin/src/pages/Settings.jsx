import {
  User,
  ShieldCheck,
  ChartNoAxesCombined,
  ShieldOff,
  ExternalLink,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Badge from '../components/ui/Badge'

import Card, {
  CardHeader,
  CardContent,
} from '../components/ui/Card'

import useAuth from '../hooks/useAuth'

const portfolioUrl =
  'https://shaadh07.github.io/portfolio/'

export default function Settings() {
  const { user, isAdmin } = useAuth()

  return (
    <div className="space-y-4">

      {/* Page Header */}

      <PageHeader title="Settings" />

      {/* Settings Grid */}

      <div
        className="
          grid grid-cols-1
          items-start gap-4
          xl:grid-cols-2
        "
      >

        {/* Account Information */}

        <Card>

          <CardHeader>

            <div className="flex items-center gap-2.5">

              <User
                size={17}
                strokeWidth={1.8}
                className="text-secondary"
                aria-hidden="true"
              />

              <h2 className="text-sm font-bold text-foreground">
                Account information
              </h2>

            </div>

          </CardHeader>

          <CardContent>

            <div className="divide-y divide-border">

              {/* Email Address */}

              <div
                className="
                  flex flex-wrap items-center
                  justify-between gap-2
                  pb-4
                "
              >

                <span className="text-xs text-muted">
                  Email address
                </span>

                <span
                  className="
                    min-w-0 break-all
                    text-xs font-semibold
                    text-foreground
                  "
                >
                  {user?.email || 'Unavailable'}
                </span>

              </div>

              {/* Account Role */}

              <div
                className="
                  flex flex-wrap items-center
                  justify-between gap-2
                  py-4
                "
              >

                <span className="text-xs text-muted">
                  Account role
                </span>

                <span className="text-xs font-semibold text-foreground">

                  {isAdmin
                    ? 'Owner / Administrator'
                    : 'Unauthorized'}

                </span>

              </div>

              {/* Authorization Status */}

              <div
                className="
                  flex flex-wrap items-center
                  justify-between gap-3
                  pt-4
                "
              >

                <div className="flex items-center gap-2">

                  <ShieldCheck
                    size={15}
                    strokeWidth={1.7}
                    className="text-muted"
                    aria-hidden="true"
                  />

                  <span className="text-xs text-muted">
                    Authorization status
                  </span>

                </div>

                <Badge
                  variant={isAdmin ? 'success' : 'danger'}
                  dot
                >

                  {isAdmin
                    ? 'Authorized'
                    : 'Unauthorized'}

                </Badge>

              </div>

            </div>

          </CardContent>

        </Card>

        {/* Analytics Preferences */}

        <Card>

          <CardHeader>

            <div className="flex items-center gap-2.5">

              <ChartNoAxesCombined
                size={17}
                strokeWidth={1.8}
                className="text-chart-views"
                aria-hidden="true"
              />

              <h2 className="text-sm font-bold text-foreground">
                Analytics preferences
              </h2>

            </div>

          </CardHeader>

          <CardContent className="space-y-3">

            {/* Exclude Browser */}

            <a
              href={`${portfolioUrl}?analytics=off`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Exclude this browser from analytics, opens in a new tab"
              className="
                group flex items-center gap-3
                rounded-control
                border border-white/[0.08]
                bg-white/[0.035]
                px-3 py-3
                transition-all duration-200
                hover:border-white/15
                hover:bg-white/[0.09]
              "
            >

              <div
                className="
                  flex h-9 w-9 shrink-0
                  items-center justify-center
                  rounded-control
                  bg-white/[0.06]
                  text-secondary
                "
              >

                <ShieldOff
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />

              </div>

              <span
                className="
                  min-w-0 flex-1
                  text-xs font-semibold
                  text-secondary
                  group-hover:text-foreground
                "
              >
                Exclude this browser
              </span>

              <ExternalLink
                size={14}
                strokeWidth={1.7}
                className="
                  shrink-0 text-muted
                  group-hover:text-foreground
                "
                aria-hidden="true"
              />

            </a>

            {/* Enable Tracking */}

            <a
              href={`${portfolioUrl}?analytics=on`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enable analytics tracking, opens in a new tab"
              className="
                group flex items-center gap-3
                rounded-control
                border border-white/[0.08]
                bg-white/[0.035]
                px-3 py-3
                transition-all duration-200
                hover:border-white/15
                hover:bg-white/[0.09]
              "
            >

              <div
                className="
                  flex h-9 w-9 shrink-0
                  items-center justify-center
                  rounded-control
                  bg-white/[0.06]
                  text-chart-visitors
                "
              >

                <ChartNoAxesCombined
                  size={17}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />

              </div>

              <span
                className="
                  min-w-0 flex-1
                  text-xs font-semibold
                  text-secondary
                  group-hover:text-foreground
                "
              >
                Enable tracking
              </span>

              <ExternalLink
                size={14}
                strokeWidth={1.7}
                className="
                  shrink-0 text-muted
                  group-hover:text-foreground
                "
                aria-hidden="true"
              />

            </a>

            <p className="px-1 text-[11px] text-muted">
              Applies to this browser only.
            </p>

          </CardContent>

        </Card>

      </div>

    </div>
  )
}