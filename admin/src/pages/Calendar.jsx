import { useEffect, useState } from 'react'

import {
  Plus,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  RefreshCw,
  Pencil,
  AlertCircle,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'

import Card, {
  CardHeader,
  CardContent,
} from '../components/ui/Card'

import CalendarGrid from '../components/calendar/CalendarGrid'
import EventModal from '../components/calendar/EventModal'

import {
  EVENT_CATEGORIES,
  getCalendarEvents,
} from '../services/calendarService'

import {
  CALENDAR_VIEWS,
  toDateKey,
  fromDateKey,
  getCalendarRange,
  navigateCalendarDate,
  formatCalendarHeading,
  formatSelectedDate,
  formatEventTime,
  getEventsForDate,
} from '../utils/calendar'

/* ========================================
   SELECTED DAY AGENDA
======================================== */

function CalendarAgenda({
  date,
  events,
  loading,
  onCreateEvent,
  onEditEvent,
}) {
  const dayEvents = getEventsForDate(events, date)

  return (
    <Card className="min-w-0">

      <CardHeader
        className="
          flex items-start justify-between
          gap-2 px-3! py-2!
        "
      >

        <div className="min-w-0">

          <h2 className="text-xs font-bold text-foreground">
            {formatSelectedDate(fromDateKey(date))}
          </h2>

          <p className="mt-0.5 text-[11px] text-muted">
            {loading
              ? 'Loading events...'
              : dayEvents.length +
                (dayEvents.length === 1
                  ? ' event'
                  : ' events')}
          </p>

        </div>

        <button
          type="button"
          title="Add event"
          aria-label="Add event for selected date"
          onClick={() => onCreateEvent(date)}
          className="
            flex h-7 w-7 shrink-0
            items-center justify-center
            rounded-control
            border border-border
            bg-white/5 text-secondary
            transition-colors
            hover:bg-white/10
            hover:text-foreground
          "
        >
          <Plus size={14} aria-hidden="true" />
        </button>

      </CardHeader>

      <CardContent className="p-3!">

        {dayEvents.length ? (

          <div className="space-y-1.5">

            {dayEvents.map((event) => {
              const category = EVENT_CATEGORIES.find(
                (item) => item.value === event.category
              )

              const color =
                category?.color || '#86A9FF'

              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => onEditEvent(event)}
                  className="
                    group w-full
                    rounded-control
                    border border-border
                    bg-white/[0.035]
                    p-2.5 text-left
                    transition-colors
                    hover:bg-white/[0.07]
                  "
                >

                  {/* Event Heading */}

                  <div className="flex items-start gap-2">

                    <span
                      aria-hidden="true"
                      className="
                        mt-1 h-1.5 w-1.5
                        shrink-0 rounded-full
                      "
                      style={{
                        backgroundColor: color,
                      }}
                    />

                    <div className="min-w-0 flex-1">

                      <h3 className="break-words text-xs font-semibold text-foreground">
                        {event.title}
                      </h3>

                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatEventTime(event)}
                      </p>

                    </div>

                    <Pencil
                      size={12}
                      className="
                        shrink-0 text-muted
                        group-hover:text-foreground
                      "
                      aria-hidden="true"
                    />

                  </div>

                  {/* Event Category */}

                  <div className="mt-2">

                    <span
                      className="
                        rounded-md
                        px-1.5 py-0.5
                        text-[10px] font-semibold
                      "
                      style={{
                        color,
                        backgroundColor: color + '18',
                      }}
                    >
                      {category?.label || 'Event'}
                    </span>

                  </div>

                  {/* Event Description */}

                  {event.description && (
                    <p
                      className="
                        mt-2 line-clamp-2
                        break-words text-[11px]
                        text-muted
                      "
                    >
                      {event.description}
                    </p>
                  )}

                </button>
              )
            })}

          </div>

        ) : (

          <div
            className="
              flex flex-col
              items-center justify-center
              gap-2 py-6 text-center
            "
          >

            <CalendarDays
              size={23}
              strokeWidth={1.5}
              className="text-muted"
              aria-hidden="true"
            />

            <p className="text-xs text-muted">
              {loading
                ? 'Loading events...'
                : 'No events scheduled'}
            </p>

          </div>

        )}

      </CardContent>

    </Card>
  )
}

/* ========================================
   CALENDAR PAGE
======================================== */

export default function Calendar() {
  const [date, setDate] = useState(
    () => new Date()
  )

  const [selectedDate, setSelectedDate] = useState(
    () => toDateKey(new Date())
  )

  const [view, setView] = useState('month')

  const [direction, setDirection] = useState(null)

  const [events, setEvents] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  const [modalOpen, setModalOpen] = useState(false)

  const [editingEvent, setEditingEvent] = useState(null)

  const [modalDate, setModalDate] = useState(
    () => toDateKey(new Date())
  )

  const {
    startDate,
    endDate,
  } = getCalendarRange(date, view)

  /* ========================================
     LOAD CALENDAR EVENTS
  ======================================== */

  useEffect(() => {
    let active = true

    async function loadEvents() {
      setLoading(true)
      setError('')

      try {
        const data = await getCalendarEvents(
          startDate,
          endDate
        )

        if (active) {
          setEvents(data)
        }
      } catch (err) {
        if (active) {
          setEvents([])

          setError(
            err.message ||
            'Unable to load calendar events.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadEvents()

    return () => {
      active = false
    }
  }, [startDate, endDate, refreshKey])

  /* ========================================
     CALENDAR NAVIGATION
  ======================================== */

  function handleNavigate(amount) {
    const nextDate = navigateCalendarDate(
      date,
      view,
      amount
    )

    setDirection(
      amount > 0 ? 'next' : 'previous'
    )

    setDate(nextDate)

    setSelectedDate(toDateKey(nextDate))
  }

  function handleToday() {
    const today = new Date()

    setDirection(null)
    setDate(today)
    setSelectedDate(toDateKey(today))
  }

  function handleViewChange(nextView) {
    setDirection(null)
    setDate(fromDateKey(selectedDate))
    setView(nextView)
  }

  function handleSelectDate(value) {
    setSelectedDate(value)

    if (view === 'day') {
      setDate(fromDateKey(value))
    }
  }

  function handleRefresh() {
    setRefreshKey((previous) => previous + 1)
  }

  /* ========================================
     EVENT MODAL ACTIONS
  ======================================== */

  function openCreateEvent(
    targetDate = selectedDate
  ) {
    setEditingEvent(null)
    setModalDate(targetDate)
    setSelectedDate(targetDate)
    setModalOpen(true)
  }

  function openEditEvent(event) {
    setEditingEvent(event)
    setModalDate(event.starts_on)
    setModalOpen(true)
  }

  function closeEventModal() {
    setModalOpen(false)
  }

  /* Event Saved */

  function handleEventSaved(savedEvent) {
    setEvents((previous) => {
      const updated = previous.filter(
        (event) => event.id !== savedEvent.id
      )

      if (
        savedEvent.starts_on <= endDate &&
        savedEvent.ends_on >= startDate
      ) {
        updated.push(savedEvent)
      }

      return updated
    })

    handleRefresh()
  }

  /* Event Deleted */

  function handleEventDeleted(eventId) {
    setEvents((previous) =>
      previous.filter(
        (event) => event.id !== eventId
      )
    )

    handleRefresh()
  }

  /* ========================================
     PAGE LAYOUT
  ======================================== */

  return (
    <div
      className="
        mx-auto w-full max-w-[1200px]
        space-y-3
      "
    >

      {/* Page Header */}

      <PageHeader
        title="Calendar"
        actions={
          <div className="flex items-center gap-2">

            <Button
              variant="outline"
              size="icon"
              icon={RefreshCw}
              className="h-8! w-8!"
              loading={loading}
              aria-label="Refresh calendar"
              onClick={handleRefresh}
            />

            <Button
              size="sm"
              icon={Plus}
              onClick={() => openCreateEvent()}
            >
              New event
            </Button>

          </div>
        }
      />

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="
            flex flex-wrap items-center
            gap-2 rounded-panel
            border border-danger/20
            bg-danger-light p-2.5
            text-xs text-danger
          "
        >

          <AlertCircle
            size={16}
            className="shrink-0"
            aria-hidden="true"
          />

          <span className="flex-1">
            {error}
          </span>

        </div>
      )}

      {/* ====================================
          CALENDAR WORKSPACE
      ==================================== */}

      <div
        className="
          grid grid-cols-1
          items-start gap-3
          xl:grid-cols-[minmax(0,1fr)_240px]
        "
      >

        {/* Main Calendar */}

        <Card className="min-w-0 overflow-hidden">

          {/* Calendar Toolbar */}

          <CardHeader
            className="
              flex flex-wrap items-center
              justify-between gap-2
              px-3! py-2!
            "
          >

            <div className="flex flex-wrap items-center gap-1.5">

              {/* Previous */}

              <Button
                variant="outline"
                size="icon"
                icon={ChevronLeft}
                className="h-8! w-8!"
                aria-label="Previous calendar period"
                onClick={() => handleNavigate(-1)}
              />

              {/* Next */}

              <Button
                variant="outline"
                size="icon"
                icon={ChevronRight}
                className="h-8! w-8!"
                aria-label="Next calendar period"
                onClick={() => handleNavigate(1)}
              />

              {/* Date Heading */}

              <h2
                className="
                  ml-1 text-sm
                  font-bold text-foreground
                "
              >
                {formatCalendarHeading(date, view)}
              </h2>

            </div>

            {/* View Controls */}

            <div className="flex items-center gap-1.5">

              <Button
                variant="outline"
                size="sm"
                onClick={handleToday}
              >
                Today
              </Button>

              <select
                aria-label="Calendar view"
                value={view}
                onChange={(event) =>
                  handleViewChange(event.target.value)
                }
                className="
                  glass-input h-8
                  rounded-control
                  border border-border
                  px-2.5 text-xs
                  outline-none
                  focus:ring-2 focus:ring-info/15
                "
              >

                {CALENDAR_VIEWS.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}

              </select>

            </div>

          </CardHeader>

          {/* Calendar Grid */}

          <CalendarGrid
            date={date}
            selectedDate={selectedDate}
            view={view}
            events={events}
            direction={direction}
            onSelectDate={handleSelectDate}
            onCreateEvent={openCreateEvent}
            onEditEvent={openEditEvent}
          />

        </Card>

        {/* Selected Day Agenda */}

        <CalendarAgenda
          date={selectedDate}
          events={events}
          loading={loading}
          onCreateEvent={openCreateEvent}
          onEditEvent={openEditEvent}
        />

      </div>

      {/* Event Dialog */}

      <EventModal
        open={modalOpen}
        event={editingEvent}
        selectedDate={modalDate}
        onClose={closeEventModal}
        onSaved={handleEventSaved}
        onDeleted={handleEventDeleted}
      />

    </div>
  )
}