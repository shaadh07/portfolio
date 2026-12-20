import { useEffect, useState } from 'react'

import { Link } from 'react-router-dom'

import {
  ArrowUpRight,
  AlertCircle,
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

import Card, {
  CardHeader,
  CardContent,
} from '../ui/Card'

import Button from '../ui/Button'
import Spinner from '../ui/Spinner'

import { ROUTES } from '../../constants/routes'

import {
  getAnalytics,
  summarizeAnalytics,
} from '../../services/analyticsService'

/* Chart Configuration */

const COLORS = {
  views: 'var(--color-chart-views)',
  visitors: 'var(--color-chart-visitors)',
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

/* Visitor Chart */

export default function VisitorChart({
  refreshKey = 0,
}) {
  const [days, setDays] = useState(7)

  const [data, setData] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [retryKey, setRetryKey] = useState(0)

  /* Load Analytics */

  useEffect(() => {
    let active = true

    async function loadTraffic() {
      setLoading(true)
      setError('')

      try {
        const events = await getAnalytics(days)

        if (!active) return

        const analytics = summarizeAnalytics(
          events,
          days
        )

        setData(analytics.dailyTraffic || [])
      } catch (err) {
        if (!active) return

        console.error(
          'Visitor activity error:',
          err
        )

        setError('Unable to load visitor activity.')
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadTraffic()

    return () => {
      active = false
    }
  }, [days, refreshKey, retryKey])

  return (
    <Card className="flex h-full flex-col">

      {/* Chart Header */}

      <CardHeader
        className="
          flex flex-wrap items-center
          justify-between gap-3
        "
      >

        <h2 className="text-sm font-bold text-foreground">
          Visitor activity
        </h2>

        <div className="flex items-center gap-2">

          {/* Date Range */}

          <select
            aria-label="Visitor activity date range"
            value={days}
            onChange={(event) =>
              setDays(Number(event.target.value))
            }
            className="
              glass-input h-8
              rounded-control border border-border
              px-2.5 text-xs
              outline-none
              focus:ring-2 focus:ring-info/15
            "
          >

            <option value={7}>
              Last 7 days
            </option>

            <option value={30}>
              Last 30 days
            </option>

            <option value={90}>
              Last 90 days
            </option>

          </select>

          {/* Full Analytics Link */}

          <Link
            to={ROUTES.ANALYTICS}
            title="View full analytics"
            aria-label="View full analytics"
            className="
              flex h-8 w-8 items-center
              justify-center rounded-control
              text-muted transition-colors
              hover:bg-white/10
              hover:text-foreground
            "
          >

            <ArrowUpRight
              size={15}
              strokeWidth={1.8}
              aria-hidden="true"
            />

          </Link>

        </div>

      </CardHeader>

      <CardContent className="flex flex-1 flex-col">

        {/* Chart Legend */}

        <div className="flex flex-wrap items-center gap-4">

          <div className="flex items-center gap-2">

            <span
              aria-hidden="true"
              className="w-5 border-t-2 border-chart-views"
            />

            <span className="text-[11px] text-secondary">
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

            <span className="text-[11px] text-secondary">
              Unique sessions
            </span>

          </div>

        </div>

        {/* Chart Content */}

        <div className="mt-4 h-56 min-w-0 sm:h-60">

          {/* Loading State */}

          {loading ? (

            <div className="flex h-full items-center justify-center">

              <Spinner label="Loading visitor activity..." />

            </div>

          /* Error State */

          ) : error ? (

            <div
              role="alert"
              className="
                flex h-full flex-col
                items-center justify-center
                gap-3 text-center
              "
            >

              <AlertCircle
                size={24}
                className="text-danger"
                aria-hidden="true"
              />

              <p className="text-xs text-danger">
                {error}
              </p>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setRetryKey((previous) => previous + 1)
                }
              >
                Try again
              </Button>

            </div>

          /* Live Traffic Chart */

          ) : (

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

                {/* Grid */}

                <CartesianGrid
                  stroke={COLORS.grid}
                  strokeDasharray="3 3"
                  vertical={false}
                />

                {/* Date Axis */}

                <XAxis
                  dataKey="date"
                  tickFormatter={(value) =>
                    formatChartDate(value)
                  }
                  tick={{
                    fontSize: 10,
                    fill: COLORS.text,
                  }}
                  minTickGap={18}
                  interval="preserveStartEnd"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                />

                {/* Count Axis */}

                <YAxis
                  allowDecimals={false}
                  domain={[
                    0,
                    (max) => Math.max(1, max),
                  ]}
                  width={32}
                  tick={{
                    fontSize: 10,
                    fill: COLORS.text,
                  }}
                  tickLine={false}
                  axisLine={false}
                />

                {/* Tooltip */}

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
                    fontSize: '11px',
                    color: '#F1F0EF',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                  }}
                  labelStyle={{
                    color: '#F1F0EF',
                    fontWeight: 600,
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

          )}

        </div>

      </CardContent>

    </Card>
  )
}