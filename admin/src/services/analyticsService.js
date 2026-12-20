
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

  function summarizeVisitorSessions(events) {
  const sessions = new Map()

  const orderedEvents = [...events].sort(
    (a, b) =>
      new Date(a.created_at) - new Date(b.created_at)
  )

  orderedEvents.forEach(event => {
    const id = event.session_id

    if (!sessions.has(id)) {
      sessions.set(id, {
        id,
        firstSeen: event.created_at,
        lastSeen: event.created_at,
        device: 'Unknown',
        source: 'Unknown',
        countryCode: null,
        pageViews: 0,
        projectClicks: 0,
        resumeClicks: 0,
        certificateClicks: 0,
        activities: [],
      })
    }

  const session = sessions.get(id)

  session.lastSeen = event.created_at

  if (
    !session.countryCode &&
    typeof event.country_code === 'string' &&
    /^[A-Z]{2}$/.test(event.country_code) &&
    event.country_code !== 'XX'
  ) {
    session.countryCode = event.country_code
  }

    switch (event.event_type) {
      case 'page_view':
        if (session.pageViews === 0) {
          session.device =
            event.device_type || 'Unknown'

          session.source =
            event.referrer || 'Direct'
        }

        session.pageViews++
        break

      case 'project_click':
        session.projectClicks++
        break

      case 'resume_click':
        session.resumeClicks++
        break

      case 'certificate_click':
        session.certificateClicks++
        break
    }

    session.activities.push({
      type: event.event_type,
      label: event.event_label,
      path: event.page_path,
      time: event.created_at,
    })
  })

  return Array.from(sessions.values())
    .filter(session => session.pageViews > 0)
    .sort(
      (a, b) =>
        new Date(b.lastSeen) - new Date(a.lastSeen)
    )
}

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
    visitorSessions: summarizeVisitorSessions(events),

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
