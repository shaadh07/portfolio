import { useEffect, useState } from 'react'

import {
  Eye,
  Users,
  MousePointerClick,
  CalendarDays,
  Download,
  Award,
  RefreshCw,
} from 'lucide-react'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'

import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'

import Card, {
  CardHeader,
  CardContent,
} from '../components/ui/Card'

import Spinner from '../components/ui/Spinner'
import StatCard from '../components/dashboard/StatCard'
import VisitorActivity from '../components/analytics/VisitorActivity'

import {
  getAnalytics,
  summarizeAnalytics,
} from '../services/analyticsService'

/* Chart Configuration */

const COLORS = {
  views: 'var(--color-chart-views)',
  visitors: 'var(--color-chart-visitors)',
  projects: 'var(--color-chart-projects)',
  resume: 'var(--color-chart-resume)',
  certificates: 'var(--color-chart-certificates)',
  grid: 'var(--color-chart-grid)',
  text: 'var(--color-chart-text)',
}

const numberFormatter = new Intl.NumberFormat('en-IN')

function formatChartDate(value, detailed = false) {
  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(detailed ? { year: 'numeric' } : {}),
  })
}

/* Chart Legend */

function TrafficLegend() {
  return (
    <div className="flex flex-wrap items-center gap-4">

      <div className="flex items-center gap-2">

        <span
          aria-hidden="true"
          className="w-5 border-t-2 border-chart-views"
        />

        <span className="text-xs text-secondary">
          Page views
        </span>

      </div>

      <div className="flex items-center gap-2">

        <span
          aria-hidden="true"
          className="
            w-5 border-t-2 border-dashed
            border-chart-visitors
          "
        />

        <span className="text-xs text-secondary">
          Unique sessions
        </span>

      </div>

    </div>
  )
}

/* Traffic Chart */

function TrafficChart({ data, days }) {
  return (
    <Card>

      <CardHeader>

        <h2 className="text-sm font-bold text-foreground">
          Daily traffic
        </h2>

      </CardHeader>

      <CardContent>

        <TrafficLegend />

        <div className="mt-4 h-64 min-w-0 sm:h-72">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart
              data={data}
              margin={{
                top: 12,
                right: 12,
                bottom: 5,
                left: 0,
              }}
            >

              {/* Chart Grid */}

              <CartesianGrid
                stroke={COLORS.grid}
                strokeDasharray="3 3"
                vertical={false}
              />

              {/* Horizontal Axis */}

              <XAxis
                dataKey="date"
                tickFormatter={(value) =>
                  formatChartDate(value)
                }
                tick={{
                  fontSize: 11,
                  fill: COLORS.text,
                }}
                minTickGap={18}
                interval="preserveStartEnd"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />

              {/* Vertical Axis */}

              <YAxis
                allowDecimals={false}
                domain={[
                  0,
                  (max) => Math.max(1, max),
                ]}
                width={36}
                tick={{
                  fontSize: 11,
                  fill: COLORS.text,
                }}
                tickLine={false}
                axisLine={false}
              />

              {/* Chart Tooltip */}

              <Tooltip
                labelFormatter={(value) =>
                  formatChartDate(value, true)
                }
                formatter={(value, name) => [
                  numberFormatter.format(value),
                  name,
                ]}
                cursor={{
                  stroke: 'rgba(255, 255, 255, 0.2)',
                  strokeDasharray: '3 3',
                }}
                contentStyle={{
                  backgroundColor: '#35343B',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#F1F0EF',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                }}
                labelStyle={{
                  fontWeight: 600,
                  color: '#F1F0EF',
                  marginBottom: '6px',
                }}
              />

              {/* Page Views */}

              <Line
                type="linear"
                dataKey="views"
                name="Page views"
                stroke={COLORS.views}
                strokeWidth={2.5}
                dot={
                  days <= 7
                    ? {
                        r: 3,
                        fill: COLORS.views,
                        strokeWidth: 0,
                      }
                    : false
                }
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />

              {/* Unique Sessions */}

              <Line
                type="linear"
                dataKey="visitors"
                name="Unique sessions"
                stroke={COLORS.visitors}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={
                  days <= 7
                    ? {
                        r: 3,
                        fill: COLORS.visitors,
                        strokeWidth: 0,
                      }
                    : false
                }
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </CardContent>

    </Card>
  )
}

/* Percentage Breakdown */

function Breakdown({
  title,
  data = [],
  color = COLORS.views,
}) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  )

  return (
    <Card className="h-full">

      <CardHeader>

        <h2 className="text-sm font-bold text-foreground">
          {title}
        </h2>

      </CardHeader>

      <CardContent className="space-y-4">

        {!data.length || total === 0 ? (

          <p className="py-5 text-center text-xs text-muted">
            No activity recorded yet.
          </p>

        ) : (

          data.slice(0, 10).map((item) => {
            const percentage =
              (item.value / total) * 100

            return (
              <div
                key={item.name}
                className="space-y-2"
              >

                {/* Breakdown Label */}

                <div
                  className="
                    flex items-start
                    justify-between gap-3
                    text-xs
                  "
                >

                  <span
                    className="
                      min-w-0 break-words
                      font-medium text-foreground
                    "
                  >
                    {item.name}
                  </span>

                  <span
                    className="
                      shrink-0 text-secondary
                      tabular-nums
                    "
                  >
                    {numberFormatter.format(item.value)}
                    {' · '}
                    {percentage.toFixed(1)}%
                  </span>

                </div>

                {/* Progress Bar */}

                <div
                  className="
                    h-1.5 overflow-hidden
                    rounded-full bg-white/[0.07]
                  "
                >

                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: color,
                    }}
                  />

                </div>

              </div>
            )
          })

        )}

      </CardContent>

    </Card>
  )
}

/* Analytics Page */

export default function Analytics() {
  const [days, setDays] = useState(7)

  const [data, setData] = useState(null)

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  /* Load Analytics */

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setError('')

      try {
        const events = await getAnalytics(days)

        if (active) {
          setData(
            summarizeAnalytics(events, days)
          )
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || 'Unable to load analytics.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      active = false
    }
  }, [days, refreshKey])

  /* Analytics Statistics */

  const stats = [
    {
      title: 'Page views',
      value: data?.totalViews,
      icon: Eye,
      iconClassName: 'text-chart-views',
    },
    {
      title: 'Unique sessions',
      value: data?.uniqueVisitors,
      icon: Users,
      iconClassName: 'text-chart-visitors',
    },
    {
      title: "Today's views",
      value: data?.todayViews,
      icon: CalendarDays,
      iconClassName: 'text-chart-views',
    },
    {
      title: 'Project clicks',
      value: data?.projectClicks,
      icon: MousePointerClick,
      iconClassName: 'text-chart-projects',
    },
    {
      title: 'Resume clicks',
      value: data?.resumeClicks,
      icon: Download,
      iconClassName: 'text-chart-resume',
    },
    {
      title: 'Certificate clicks',
      value: data?.certificateClicks,
      icon: Award,
      iconClassName: 'text-chart-certificates',
    },
  ]

  /* Page Layout */

  return (
    <div className="space-y-4">

      {/* Page Header */}

      <PageHeader
        title="Analytics"
        actions={
          <div className="flex flex-wrap items-center gap-2">

            {/* Date Range */}

            <select
              aria-label="Analytics date range"
              value={days}
              onChange={(event) =>
                setDays(Number(event.target.value))
              }
              className="
                glass-input h-9
                rounded-control border border-border
                px-3 text-xs
                outline-none
                focus:ring-2 focus:ring-info/15
              "
            >

              <option value={7}>Last 7 days</option>

              <option value={30}>Last 30 days</option>

              <option value={90}>Last 90 days</option>

            </select>

            {/* Refresh */}

            <Button
              variant="outline"
              icon={RefreshCw}
              loading={loading}
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
            >
              Refresh
            </Button>

          </div>
        }
      />

      {/* Error Message */}

      {error && (
        <p
          role="alert"
          className="
            rounded-panel border border-danger/20
            bg-danger-light p-4
            text-xs text-danger
          "
        >
          {error}
        </p>
      )}

      {/* Loading State */}

      {loading ? (

        <div className="flex justify-center py-16">

          <Spinner label="Loading analytics..." />

        </div>

      ) : !error && data && (

        <>

          {/* Statistics */}

          <div
            className="
              grid grid-cols-2 gap-3
              sm:grid-cols-3
              2xl:grid-cols-6
            "
          >

            {stats.map((stat) => (
              <StatCard
                key={stat.title}
                {...stat}
              />
            ))}

          </div>

          {/* Daily Traffic */}

          <TrafficChart
            data={data.dailyTraffic}
            days={days}
          />

          {/* Analytics Breakdown */}

          <div
            className="
              grid grid-cols-1 gap-4
              lg:grid-cols-2 xl:grid-cols-3
            "
          >

            <Breakdown
              title="Traffic sources"
              data={data.sources}
              color={COLORS.views}
            />

            <Breakdown
              title="Device categories"
              data={data.devices}
              color={COLORS.visitors}
            />

            <Breakdown
              title="Most clicked projects"
              data={data.popularProjects}
              color={COLORS.projects}
            />

          </div>

          {/* Visitor Activity */}

          <VisitorActivity
            key={days}
            sessions={data.visitorSessions || []}
          />

          {/* Analytics Information */}

          <p className="px-1 text-[11px] text-muted">
            Unique sessions represent browsing sessions,
            not individually identified visitors.
            Device categories are based on viewport width.
          </p>

        </>

      )}

    </div>
  )
}