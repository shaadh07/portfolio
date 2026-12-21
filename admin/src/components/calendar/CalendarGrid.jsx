import {
  Plus,
  CalendarDays,
} from 'lucide-react'

import { cn } from '../../utils/cn'

import {
  WEEKDAYS,
  toDateKey,
  isSameMonth,
  getCalendarDates,
  getEventsForDate,
  formatEventTime,
  formatSelectedDate,
} from '../../utils/calendar'

import {
  EVENT_CATEGORIES,
} from '../../services/calendarService'

/* ========================================
   EVENT COLOR
======================================== */

function getEventColor(category) {
  return (
    EVENT_CATEGORIES.find(
      (item) => item.value === category
    )?.color || '#86A9FF'
  )
}

/* ========================================
   CALENDAR EVENT
======================================== */

function CalendarEvent({
  event,
  compact = false,
  onClick,
}) {
  const color = getEventColor(event.category)

  return (
    <button
      type="button"
      title={
        event.title + ' — ' + formatEventTime(event)
      }
      onClick={(eventObject) => {
        eventObject.stopPropagation()
        onClick?.(event)
      }}
      className={cn(
        'group w-full min-w-0',
        'rounded border-l-2',
        'text-left transition-colors',
        'hover:brightness-110',
        compact
          ? 'px-1.5 py-0.5 text-[10px] leading-4'
          : 'px-2.5 py-2 text-xs'
      )}
      style={{
        borderLeftColor: color,
        backgroundColor: color + '18',
      }}
    >

      <span
        className={cn(
          'block font-semibold text-foreground',
          compact
            ? 'truncate'
            : 'break-words'
        )}
      >
        {event.title}
      </span>

      {!compact && (
        <span className="mt-0.5 block text-[11px] text-secondary">

          {formatEventTime(event)}

          {event.starts_on !== event.ends_on && (
            <span> · Multi-day</span>
          )}

        </span>
      )}

    </button>
  )
}

/* ========================================
   DAY CELL
======================================== */

function DayCell({
  day,
  currentDate,
  selectedDate,
  today,
  events,
  view,
  onSelectDate,
  onEditEvent,
  onCreateEvent,
}) {
  const dateKey = toDateKey(day)

  const isToday = dateKey === today

  const isSelected = dateKey === selectedDate

  const outsideMonth =
    view === 'month' &&
    !isSameMonth(day, currentDate)

  const dayEvents = getEventsForDate(
    events,
    dateKey
  )

  const compact = view === 'month'

  const visibleEvents = compact
    ? dayEvents.slice(0, 2)
    : dayEvents

  const hiddenEvents =
    dayEvents.length - visibleEvents.length

  return (
    <div
      className={cn(
        'group relative min-w-0',
        'border-b border-r border-border',
        'last:border-r-0',
        'p-1.5 transition-colors',

        compact
          ? 'min-h-[88px]'
          : 'min-h-[220px]',

        isSelected && 'bg-info/[0.045]',
        outsideMonth && 'bg-black/[0.035]'
      )}
    >

      {/* Day Header */}

      <div className="mb-1 flex items-center justify-between gap-1">

        <button
          type="button"
          aria-label={formatSelectedDate(day)}
          aria-pressed={isSelected}
          onClick={() =>
            onSelectDate?.(dateKey)
          }
          className={cn(
            'flex h-6 w-6 shrink-0',
            'items-center justify-center',
            'rounded-md text-[11px] font-semibold',
            'transition-colors',

            isToday
              ? 'bg-info text-background'
              : isSelected
                ? 'bg-white/15 text-foreground'
                : outsideMonth
                  ? 'text-muted'
                  : 'text-secondary hover:bg-white/10'
          )}
        >

          {day.getDate()}

        </button>

        {/* Add Event */}

        <button
          type="button"
          title="Add event"
          aria-label={
            'Add event on ' + formatSelectedDate(day)
          }
          onClick={() =>
            onCreateEvent?.(dateKey)
          }
          className="
            flex h-6 w-6 shrink-0
            items-center justify-center
            rounded-md text-muted
            opacity-100 transition-colors
            hover:bg-white/10
            hover:text-foreground
            lg:opacity-0
            lg:group-hover:opacity-100
            lg:group-focus-within:opacity-100
          "
        >

          <Plus
            size={12}
            strokeWidth={1.8}
            aria-hidden="true"
          />

        </button>

      </div>

      {/* Events */}

      <div className="space-y-0.5">

        {visibleEvents.map((event) => (
          <CalendarEvent
            key={event.id}
            event={event}
            compact={compact}
            onClick={onEditEvent}
          />
        ))}

        {/* Additional Events */}

        {hiddenEvents > 0 && (
          <button
            type="button"
            onClick={() =>
              onSelectDate?.(dateKey)
            }
            className="
              px-1 text-[10px]
              leading-4 text-muted
              transition-colors
              hover:text-foreground
            "
          >
            +{hiddenEvents} more
          </button>
        )}

      </div>

    </div>
  )
}

/* ========================================
   DAILY VIEW
======================================== */

function DailyView({
  date,
  events,
  onCreateEvent,
  onEditEvent,
}) {
  const dateKey = toDateKey(date)

  const dayEvents = getEventsForDate(
    events,
    dateKey
  )

  return (
    <section className="min-h-[260px] p-3">

      <div
        className="
          mb-3 flex flex-wrap
          items-center justify-between gap-2
        "
      >

        <h2 className="text-sm font-semibold text-foreground">
          {formatSelectedDate(date)}
        </h2>

        <button
          type="button"
          onClick={() =>
            onCreateEvent?.(dateKey)
          }
          className="
            flex items-center gap-1.5
            rounded-control
            border border-border
            bg-white/5 px-2.5 py-1.5
            text-xs text-secondary
            transition-colors
            hover:bg-white/10
            hover:text-foreground
          "
        >

          <Plus size={13} aria-hidden="true" />

          Add event

        </button>

      </div>

      {dayEvents.length ? (

        <div className="space-y-1.5">

          {dayEvents.map((event) => (
            <CalendarEvent
              key={event.id}
              event={event}
              onClick={onEditEvent}
            />
          ))}

        </div>

      ) : (

        <div
          className="
            flex min-h-[185px]
            flex-col items-center
            justify-center gap-2
            text-center
          "
        >

          <CalendarDays
            size={24}
            strokeWidth={1.5}
            className="text-muted"
            aria-hidden="true"
          />

          <p className="text-xs text-muted">
            No events scheduled
          </p>

        </div>

      )}

    </section>
  )
}

/* ========================================
   CALENDAR GRID
======================================== */

export default function CalendarGrid({
  date,
  selectedDate,
  view = 'month',
  events = [],
  direction = null,
  onSelectDate,
  onEditEvent,
  onCreateEvent,
}) {
  const today = toDateKey(new Date())

  const days = getCalendarDates(
    date,
    view
  )

  const animation =
    direction === 'next'
      ? 'motion-calendar-next'
      : direction === 'previous'
        ? 'motion-calendar-previous'
        : ''

  /* Daily View */

  if (view === 'day') {
    return (
      <div
        key={toDateKey(date)}
        className={animation}
      >

        <DailyView
          date={date}
          events={events}
          onCreateEvent={onCreateEvent}
          onEditEvent={onEditEvent}
        />

      </div>
    )
  }

  /* Monthly and Weekly Views */

  return (
    <div className="overflow-x-auto">

      <div
        key={view + '-' + toDateKey(days[0])}
        className={cn(
          'min-w-[560px]',
          animation
        )}
      >

        {/* Weekday Headers */}

        <div
          className="
            grid grid-cols-7
            border-b border-border
            bg-black/[0.06]
          "
        >

          {WEEKDAYS.map((weekday) => (
            <div
              key={weekday}
              className="
                py-2 text-center
                text-[11px]
                font-semibold text-muted
              "
            >
              {weekday}
            </div>
          ))}

        </div>

        {/* Calendar Days */}

        <div
          className="
            grid grid-cols-7
            [&>*:nth-child(7n)]:border-r-0
          "
        >

          {days.map((day) => (
            <DayCell
              key={toDateKey(day)}
              day={day}
              currentDate={date}
              selectedDate={selectedDate}
              today={today}
              events={events}
              view={view}
              onSelectDate={onSelectDate}
              onEditEvent={onEditEvent}
              onCreateEvent={onCreateEvent}
            />
          ))}

        </div>

      </div>

    </div>
  )
}