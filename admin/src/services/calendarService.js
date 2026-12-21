import { supabase } from '../lib/supabase'

/* ========================================
   CALENDAR CONFIGURATION
======================================== */

export const EVENT_CATEGORIES = [
  {
    value: 'project',
    label: 'Project',
    color: '#86A9FF',
  },
  {
    value: 'personal',
    label: 'Personal',
    color: '#B29AF5',
  },
  {
    value: 'reminder',
    label: 'Reminder',
    color: '#F1C078',
  },
  {
    value: 'portfolio',
    label: 'Portfolio',
    color: '#64D8C9',
  },
  {
    value: 'deadline',
    label: 'Deadline',
    color: '#FCA5A5',
  },
]

const TABLE = 'planner_events'

/* ========================================
   DATE VALIDATION
======================================== */

function isValidDate(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}

/* Time Formatting */

function normalizeTime(value) {
  if (!value) return null

  const time = value.trim()

  if (
    !/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(time)
  ) {
    throw new Error('Enter a valid event time.')
  }

  return time.length === 5 ? `${time}:00` : time
}

/* ========================================
   EVENT VALIDATION
======================================== */

function prepareEvent(values) {
  const title = (values.title || '').trim()

  const description =
    (values.description || '').trim()

  const category = values.category || 'project'

  const startsOn = values.starts_on

  const endsOn = values.ends_on || startsOn

  const allDay = values.all_day ?? true

  if (!title) {
    throw new Error('Event title is required.')
  }

  if (title.length > 150) {
    throw new Error(
      'Event title cannot exceed 150 characters.'
    )
  }

  if (
    !EVENT_CATEGORIES.some(
      (item) => item.value === category
    )
  ) {
    throw new Error('Invalid event category.')
  }

  if (
    !isValidDate(startsOn) ||
    !isValidDate(endsOn)
  ) {
    throw new Error('Enter a valid event date.')
  }

  if (endsOn < startsOn) {
    throw new Error(
      'End date cannot be before the start date.'
    )
  }

  const startTime = allDay
    ? null
    : normalizeTime(values.start_time)

  const endTime = allDay
    ? null
    : normalizeTime(values.end_time)

  if (!allDay && !startTime) {
    throw new Error('Start time is required.')
  }

  if (
    !allDay &&
    startsOn === endsOn &&
    endTime &&
    endTime <= startTime
  ) {
    throw new Error(
      'End time must be after the start time.'
    )
  }

  return {
    title,
    description,
    category,
    starts_on: startsOn,
    ends_on: endsOn,
    start_time: startTime,
    end_time: endTime,
    all_day: allDay,
  }
}

/* ========================================
   GET CALENDAR EVENTS
======================================== */

export async function getCalendarEvents(
  startDate,
  endDate
) {
  if (
    !isValidDate(startDate) ||
    !isValidDate(endDate) ||
    endDate < startDate
  ) {
    throw new Error('Invalid calendar date range.')
  }

  const events = []
  const pageSize = 500

  for (
    let offset = 0;
    ;
    offset += pageSize
  ) {
    const { data, error } = await supabase

      .from(TABLE)

      .select('*')

      .lte('starts_on', endDate)

      .gte('ends_on', startDate)

      .order('starts_on', {
        ascending: true,
      })

      .order('start_time', {
        ascending: true,
        nullsFirst: true,
      })

      .order('id', {
        ascending: true,
      })

      .range(
        offset,
        offset + pageSize - 1
      )

    if (error) throw error

    events.push(...(data || []))

    if (!data || data.length < pageSize) {
      break
    }
  }

  return events
}

/* ========================================
   CREATE CALENDAR EVENT
======================================== */

export async function createCalendarEvent(values) {
  const payload = prepareEvent(values)

  const { data, error } = await supabase

    .from(TABLE)

    .insert(payload)

    .select()

    .single()

  if (error) throw error

  return data
}

/* ========================================
   UPDATE CALENDAR EVENT
======================================== */

export async function updateCalendarEvent(
  eventId,
  values
) {
  if (!eventId) {
    throw new Error('Event ID is required.')
  }

  const payload = prepareEvent(values)

  const { data, error } = await supabase

    .from(TABLE)

    .update(payload)

    .eq('id', eventId)

    .select()

    .single()

  if (error) throw error

  return data
}

/* ========================================
   DELETE CALENDAR EVENT
======================================== */

export async function deleteCalendarEvent(eventId) {
  if (!eventId) {
    throw new Error('Event ID is required.')
  }

  const { data, error } = await supabase

    .from(TABLE)

    .delete()

    .eq('id', eventId)

    .select('id')

    .maybeSingle()

  if (error) throw error

  if (!data) {
    throw new Error(
      'Event not found or access denied.'
    )
  }

  return data.id
}
