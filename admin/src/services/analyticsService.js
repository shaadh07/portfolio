
import { supabase } from '../lib/supabase'

export async function getAnalytics(days = 30) {
  const start = new Date()

  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - days + 1)

  const events = []
  const pageSize = 500

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from('analytics_events')
      .select('*')
      .gte('created_at', start.toISOString())
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) throw error

    events.push(...(data ?? []))

    if (!data || data.length < pageSize) break
  }

  return events
}

function dateKey(value) {
  const date = new Date(value)

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function groupEvents(events, field) {
  const counts = new Map()

  events.forEach(event => {
    const name = event[field] || 'Unknown'

    counts.set(name, (counts.get(name) || 0) + 1)
  })

  return Array.from(counts, ([name, value]) => ({
    name,
    value,
  })).sort((a, b) => b.value - a.value)
}

export function summarizeAnalytics(events, days = 30) {
  const views = events.filter(
    event => event.event_type === 'page_view'
  )

  const projectClicks = events.filter(
    event => event.event_type === 'project_click'
  )

  const today = dateKey(new Date())
  const daily = new Map()

  for (let index = days - 1; index >= 0; index--) {
    const date = new Date()

    date.setDate(date.getDate() - index)

    daily.set(dateKey(date), {
      date: dateKey(date),
      views: 0,
      visitors: 0,
      sessions: new Set(),
    })
  }

  views.forEach(event => {
    const day = daily.get(dateKey(event.created_at))

    if (!day) return

    day.views++
    day.sessions.add(event.session_id)
    day.visitors = day.sessions.size
  })

  return {
    totalViews: views.length,

    uniqueVisitors: new Set(
      views.map(event => event.session_id)
    ).size,

    todayViews: views.filter(
      event => dateKey(event.created_at) === today
    ).length,

    projectClicks: projectClicks.length,

    resumeClicks: events.filter(
      event => event.event_type === 'resume_click'
    ).length,

    certificateClicks: events.filter(
      event => event.event_type === 'certificate_click'
    ).length,

    dailyTraffic: Array.from(
      daily.values(),
      ({ date, views, visitors }) => ({
        date,
        views,
        visitors,
      })
    ),

    sources: groupEvents(views, 'referrer'),
    devices: groupEvents(views, 'device_type'),
    popularProjects: groupEvents(
      projectClicks,
      'event_label'
    ),
  }
}
