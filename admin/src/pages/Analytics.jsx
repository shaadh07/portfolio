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
  ComposedChart,
  Bar,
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

import {
  getAnalytics,
  summarizeAnalytics,
} from '../services/analyticsService'

/* ==========================================
   Chart Configuration
========================================== */

const COLORS = {
  views: '#262626',
  visitors: '#8A8A8A',
  grid: '#D4D4D4',
  text: '#606268',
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

/* ==========================================
   Chart Legend
========================================== */

function TrafficLegend() {
  return (
    <div className="flex flex-wrap items-center gap-5">

      <div className="flex items-center gap-2">
        <span
          className="h-3 w-3 rounded-sm"
          style={{ backgroundColor: COLORS.views }}
        />

        <span className="text-xs text-secondary">
          Page views
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span
          className="h-3 w-3 rounded-sm"
          style={{ backgroundColor: COLORS.visitors }}
        />

        <span className="text-xs text-secondary">
          Unique sessions
        </span>
      </div>

    </div>
  )
}

/* ==========================================
   Traffic Chart
========================================== */

function TrafficChart({ data, days }) {
  const useBars = days <= 7

  return (
    <Card>

      <CardHeader>
        <h2 className="font-semibold text-foreground">
          Daily traffic
        </h2>

        <p className="mt-1 text-xs text-muted">
          Last {days} days
        </p>
      </CardHeader>

      <CardContent>

        <TrafficLegend />

        <div className="mt-6 h-72 min-w-0 sm:h-80">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <ComposedChart
              data={data}
              margin={{
                top: 15,
                right: 10,
                bottom: 5,
                left: 0,
              }}
              barGap={4}
              barCategoryGap="20%"
            >

              <CartesianGrid
                stroke={COLORS.grid}
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickFormatter={value =>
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

              <YAxis
                allowDecimals={false}
                domain={[0, 'auto']}
                width={36}
                tick={{
                  fontSize: 11,
                  fill: COLORS.text,
                }}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                labelFormatter={value =>
                  formatChartDate(value, true)
                }
                formatter={(value, name) => [
                  numberFormatter.format(value),
                  name,
                ]}
                cursor={{
                  fill: 'rgba(0, 0, 0, 0.035)',
                }}
                contentStyle={{
                  backgroundColor: '#F8F9FA',
                  border: '1px solid #D4D4D4',
                  borderRadius: '12px',
                  fontSize: '12px',
                  boxShadow:
                    '0 8px 24px rgba(0,0,0,0.08)',
                }}
                labelStyle={{
                  fontWeight: 600,
                  color: COLORS.views,
                  marginBottom: '6px',
                }}
              />

              {useBars ? (
                <>
                  <Bar
                    dataKey="views"
                    name="Page views"
                    fill={COLORS.views}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={false}
                  />

                  <Bar
                    dataKey="visitors"
                    name="Unique sessions"
                    fill={COLORS.visitors}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={false}
                  />
                </>
              ) : (
                <>
                  <Line
                    type="linear"
                    dataKey="views"
                    name="Page views"
                    stroke={COLORS.views}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4 }}
                    isAnimationActive={false}
                  />

                  <Line
                    type="linear"
                    dataKey="visitors"
                    name="Unique sessions"
                    stroke={COLORS.visitors}
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={false}
                    activeDot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                </>
              )}

            </ComposedChart>
          </ResponsiveContainer>

        </div>

        <p className="mt-3 text-xs text-muted">
          Page views include repeat visits.
          Unique sessions count distinct browsing sessions.
        </p>

      </CardContent>

    </Card>
  )
}

/* ==========================================
   Percentage Breakdown
========================================== */

function Breakdown({ title, data }) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  )

  return (
    <Card>

      <CardHeader>
        <h2 className="font-semibold text-foreground">
          {title}
        </h2>
      </CardHeader>

      <CardContent className="space-y-5">

        {!data.length || total === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            No activity recorded yet.
          </p>
        ) : (
          data.slice(0, 10).map(item => {
            const percentage =
              (item.value / total) * 100

            return (
              <div
                key={item.name}
                className="space-y-2"
              >

                <div
                  className="
                    flex items-start
                    justify-between gap-3 text-sm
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
                      shrink-0 tabular-nums
                      text-secondary
                    "
                  >
                    {numberFormatter.format(item.value)}
                    {' · '}
                    {percentage.toFixed(1)}%
                  </span>
                </div>

                <div
                  className="
                    h-2 overflow-hidden
                    rounded-full bg-surface-muted
                  "
                >
                  <div
                    className="
                      h-full rounded-full
                      bg-primary
                    "
                    style={{
                      width: `${percentage}%`,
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

/* ==========================================
   Analytics Page
========================================== */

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

  /* Statistics */

  const stats = [
    {
      title: 'Page views',
      value: data?.totalViews,
      icon: Eye,
    },
    {
      title: 'Unique sessions',
      value: data?.uniqueVisitors,
      icon: Users,
    },
    {
      title: "Today's views",
      value: data?.todayViews,
      icon: CalendarDays,
    },
    {
      title: 'Project clicks',
      value: data?.projectClicks,
      icon: MousePointerClick,
    },
    {
      title: 'Resume clicks',
      value: data?.resumeClicks,
      icon: Download,
    },
    {
      title: 'Certificate clicks',
      value: data?.certificateClicks,
      icon: Award,
    },
  ]

  /* Page Layout */

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <PageHeader
        title="Analytics"
        actions={
          <div className="flex flex-wrap items-center gap-2">

            <select
              aria-label="Analytics date range"
              value={days}
              onChange={event =>
                setDays(Number(event.target.value))
              }
              className="
                glass-input h-10 rounded-control
                border border-border px-3 text-sm
                outline-none
                focus:ring-2 focus:ring-primary/15
              "
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>

            <Button
              variant="outline"
              icon={RefreshCw}
              disabled={loading}
              onClick={() =>
                setRefreshKey(previous => previous + 1)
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
            rounded-panel bg-danger-light
            p-4 text-sm text-danger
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
              grid gap-4 sm:grid-cols-2
              xl:grid-cols-3 2xl:grid-cols-6
            "
          >
            {stats.map(stat => (
              <StatCard
                key={stat.title}
                {...stat}
              />
            ))}
          </div>

          {/* Traffic Chart */}

          <TrafficChart
            data={data.dailyTraffic}
            days={days}
          />

          {/* Visitor Breakdown */}

          <div className="grid gap-4 lg:grid-cols-2">

            <Breakdown
              title="Traffic sources"
              data={data.sources}
            />

            <Breakdown
              title="Device categories"
              data={data.devices}
            />

          </div>

          {/* Most Clicked Projects */}

          <Breakdown
            title="Most clicked projects"
            data={data.popularProjects}
          />

          {/* Analytics Information */}

          <p className="text-xs text-muted">
            Unique sessions are estimates, not individually
            identified visitors. Device categories are
            based on viewport width.
          </p>

        </>
      )}

    </div>
  )
}