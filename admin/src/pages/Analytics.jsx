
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
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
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

const COLORS = [
  '#262626',
  '#525252',
  '#737373',
  '#A3A3A3',
  '#D4D4D4',
]

function Breakdown({ title, data }) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  )

  return (
    <Card>
      <CardHeader>
        <h2 className="font-semibold">{title}</h2>
      </CardHeader>

      <CardContent className="space-y-4">
        {!data.length ? (
          <p className="py-6 text-center text-sm text-muted">
            No activity recorded yet.
          </p>
        ) : (
          data.slice(0, 10).map(item => (
            <div key={item.name} className="space-y-2">
              <div className="flex justify-between gap-3 text-sm">
                <span className="break-all">{item.name}</span>
                <span className="font-medium">
                  {item.value}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    width: `${item.value / total * 100}%`,
                  }}
                />
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

export default function Analytics() {
  const [days, setDays] = useState(30)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setError('')

      try {
        const events = await getAnalytics(days)

        if (active) {
          setData(summarizeAnalytics(events, days))
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load analytics.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    load()

    return () => {
      active = false
    }
  }, [days, refreshKey])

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Monitor portfolio traffic and visitor engagement."
        actions={
          <div className="flex items-center gap-2">
            <select
              aria-label="Analytics date range"
              value={days}
              onChange={event =>
                setDays(Number(event.target.value))
              }
              className="h-10 rounded-control glass-input border border-border px-3 text-sm outline-none focus:ring-2 focus:ring-primary/15"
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

      {error && (
        <p
          role="alert"
          className="rounded-panel bg-danger-light p-4 text-sm text-danger"
        >
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner label="Loading analytics..." />
        </div>
      ) : !error && data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map(stat => (
              <StatCard
                key={stat.title}
                {...stat}
              />
            ))}
          </div>

          <Card>
            <CardHeader>
              <h2 className="font-semibold">
                Visitor traffic
              </h2>

              <p className="text-sm text-muted">
                Daily page views and unique sessions
              </p>
            </CardHeader>

            <CardContent>
              <div className="h-80 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.dailyTraffic}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="date"
                      tickFormatter={value => value.slice(5)}
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis allowDecimals={false} />

                    <Tooltip />
                    <Legend />

                    <Area
                      type="monotone"
                      dataKey="views"
                      name="Page views"
                      stroke="#2563eb"
                      fill="#2563eb"
                      fillOpacity={0.12}
                    />

                    <Area
                      type="monotone"
                      dataKey="visitors"
                      name="Unique sessions"
                      stroke="#16a34a"
                      fill="#16a34a"
                      fillOpacity={0.08}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Breakdown
              title="Traffic sources"
              data={data.sources}
            />

            <Card>
              <CardHeader>
                <h2 className="font-semibold">
                  Device categories
                </h2>
              </CardHeader>

              <CardContent>
                {data.devices.length ? (
                  <div className="h-64 min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.devices}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={55}
                          outerRadius={85}
                        >
                          {data.devices.map((item, index) => (
                            <Cell
                              key={item.name}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>

                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-muted">
                    No device data available.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <Breakdown
            title="Most clicked projects"
            data={data.popularProjects}
          />

          <p className="text-xs text-muted">
            Privacy-conscious analytics. Unique sessions are
            estimates, not individually identified visitors.
            Device categories are based on viewport width.
          </p>
        </>
      )}
    </div>
  )
}
