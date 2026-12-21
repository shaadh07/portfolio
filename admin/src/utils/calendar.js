/* ========================================
   CALENDAR CONFIGURATION
======================================== */

export const WEEKDAYS = [
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
]

export const CALENDAR_VIEWS = [
  {
    value: 'month',
    label: 'Month',
  },
  {
    value: 'week',
    label: 'Week',
  },
  {
    value: 'day',
    label: 'Day',
  },
]

/* ========================================
   DATE HELPERS
======================================== */

/* Parse YYYY-MM-DD in Local Time */

export function fromDateKey(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new Error('Invalid calendar date.')
  }

  const [year, month, day] = value
    .split('-')
    .map(Number)

  const date = new Date(0)

  date.setFullYear(
    year,
    month - 1,
    day
  )

  date.setHours(12, 0, 0, 0)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error('Invalid calendar date.')
  }

  return date
}

/* Convert Date to YYYY-MM-DD */

export function toDateKey(value) {
  let date

  if (value instanceof Date) {
    date = value
  } else if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    date = fromDateKey(value)
  } else {
    date = new Date(value)
  }

  if (Number.isNaN(date.getTime())) {
    throw new Error('Invalid calendar date.')
  }

  return [
    String(date.getFullYear()).padStart(4, '0'),

    String(
      date.getMonth() + 1
    ).padStart(2, '0'),

    String(
      date.getDate()
    ).padStart(2, '0'),
  ].join('-')
}

/* Add or Subtract Days */

export function addDays(date, amount) {
  const result = new Date(date)

  result.setDate(
    result.getDate() + amount
  )

  return result
}

/* Compare Dates */

export function isSameDay(first, second) {
  return (
    toDateKey(first) === toDateKey(second)
  )
}

/* Compare Months */

export function isSameMonth(first, second) {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth()
  )
}

/* ========================================
   WEEK CALCULATIONS
======================================== */

/* Get Monday of the Selected Week */

export function getStartOfWeek(date) {
  const result = new Date(date)

  const day = result.getDay()

  const offset = (day + 6) % 7

  result.setDate(
    result.getDate() - offset
  )

  result.setHours(12, 0, 0, 0)

  return result
}

/* Get Monday to Sunday */

export function getWeekDays(date) {
  const start = getStartOfWeek(date)

  return Array.from(
    { length: 7 },

    (_, index) => addDays(start, index)
  )
}

/* ========================================
   MONTH CALCULATIONS
======================================== */

export function getMonthDays(date) {
  const firstDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    1,
    12
  )

  const lastDay = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
    12
  )

  const gridStart = getStartOfWeek(firstDay)

  const gridEnd = addDays(
    getStartOfWeek(lastDay),
    6
  )

  const days = []

  let current = gridStart

  while (current <= gridEnd) {
    days.push(new Date(current))

    current = addDays(current, 1)
  }

  return days
}

/* ========================================
   CALENDAR VIEW HELPERS
======================================== */

export function getCalendarDates(
  date,
  view = 'month'
) {
  if (view === 'week') {
    return getWeekDays(date)
  }

  if (view === 'day') {
    return [new Date(date)]
  }

  return getMonthDays(date)
}

/* Get Visible Date Range */

export function getCalendarRange(
  date,
  view = 'month'
) {
  const dates = getCalendarDates(
    date,
    view
  )

  return {
    startDate: toDateKey(dates[0]),

    endDate: toDateKey(
      dates[dates.length - 1]
    ),
  }
}

/* ========================================
   CALENDAR NAVIGATION
======================================== */

export function navigateCalendarDate(
  date,
  view,
  direction
) {
  if (view === 'day') {
    return addDays(date, direction)
  }

  if (view === 'week') {
    return addDays(
      date,
      direction * 7
    )
  }

  return new Date(
    date.getFullYear(),
    date.getMonth() + direction,
    1,
    12
  )
}

/* ========================================
   DATE FORMATTING
======================================== */

/* Format Selected Date */

export function formatSelectedDate(date) {
  return date.toLocaleDateString(
    'en-GB',
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }
  )
}

/* Format Calendar Heading */

export function formatCalendarHeading(
  date,
  view = 'month'
) {
  if (view === 'day') {
    return formatSelectedDate(date)
  }

  if (view === 'week') {
    const days = getWeekDays(date)

    const start = days[0]
    const end = days[6]

    if (isSameMonth(start, end)) {
      return (
        start.getDate() +
        ' – ' +
        end.getDate() +
        ' ' +
        end.toLocaleDateString(
          'en-GB',
          {
            month: 'long',
            year: 'numeric',
          }
        )
      )
    }

    const startLabel =
      start.toLocaleDateString(
        'en-GB',
        {
          day: 'numeric',
          month: 'short',

          ...(start.getFullYear() !== end.getFullYear()
            ? { year: 'numeric' }
            : {}),
        }
      )

    const endLabel =
      end.toLocaleDateString(
        'en-GB',
        {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }
      )

    return startLabel + ' – ' + endLabel
  }

  return date.toLocaleDateString(
    'en-GB',
    {
      month: 'long',
      year: 'numeric',
    }
  )
}

/* ========================================
   EVENT TIME FORMATTING
======================================== */

export function formatTime(value) {
  if (!value) return ''

  const [hours, minutes] = value
    .split(':')
    .map(Number)

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return ''
  }

  const time = new Date(
    2000,
    0,
    1,
    hours,
    minutes
  )

  return time.toLocaleTimeString(
    'en-IN',
    {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }
  )
}

/* Format Event Time Range */

export function formatEventTime(event) {
  if (event.all_day) {
    return 'All day'
  }

  const start = formatTime(
    event.start_time
  )

  const end = formatTime(
    event.end_time
  )

  if (start && end) {
    return start + ' – ' + end
  }

  return start || 'Time not set'
}

/* ========================================
   EVENT FILTERING
======================================== */

export function getEventsForDate(
  events = [],
  date
) {
  const dateKey =
    typeof date === 'string'
      ? date
      : toDateKey(date)

  return events

    .filter((event) => {
      return (
        event.starts_on <= dateKey &&
        event.ends_on >= dateKey
      )
    })

    .sort((first, second) => {

      /* All-day Events First */

      if (first.all_day !== second.all_day) {
        return first.all_day ? -1 : 1
      }

      /* Sort by Start Time */

      const timeComparison = (
        first.start_time || ''
      ).localeCompare(
        second.start_time || ''
      )

      if (timeComparison !== 0) {
        return timeComparison
      }

      /* Sort by Event Title */

      return first.title.localeCompare(
        second.title
      )
    })
}