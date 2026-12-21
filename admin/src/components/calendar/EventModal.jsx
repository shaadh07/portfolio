import {
  useEffect,
  useId,
  useState,
} from 'react'

import {
  Save,
  Trash2,
  AlertCircle,
} from 'lucide-react'

import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'

import {
  EVENT_CATEGORIES,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
} from '../../services/calendarService'

import {
  toDateKey,
} from '../../utils/calendar'

/* ========================================
   DEFAULT EVENT FORM
======================================== */

function createInitialForm(date, event) {
  if (event) {
    return {
      title: event.title || '',
      description: event.description || '',
      category: event.category || 'project',
      starts_on: event.starts_on,
      ends_on: event.ends_on,
      start_time: event.start_time?.slice(0, 5) || '',
      end_time: event.end_time?.slice(0, 5) || '',
      all_day: event.all_day,
    }
  }

  return {
    title: '',
    description: '',
    category: 'project',
    starts_on: date,
    ends_on: date,
    start_time: '09:00',
    end_time: '10:00',
    all_day: true,
  }
}

/* ========================================
   EVENT MODAL
======================================== */

export default function EventModal({
  open,
  event = null,
  selectedDate,
  onClose,
  onSaved,
  onDeleted,
}) {
  const formId = useId()

  const defaultDate =
    selectedDate || toDateKey(new Date())

  const [form, setForm] = useState(
    () => createInitialForm(defaultDate, event)
  )

  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const [confirmDelete, setConfirmDelete] =
    useState(false)

  const [error, setError] = useState('')

  const editing = Boolean(event?.id)

  const busy = saving || deleting

  /* Reset Form */

  useEffect(() => {
    if (!open) return

    setForm(
      createInitialForm(defaultDate, event)
    )

    setError('')
    setConfirmDelete(false)
  }, [open, defaultDate, event])

  /* Form Changes */

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  /* Start Date Changes */

  function handleStartDate(value) {
    setForm((previous) => ({
      ...previous,

      starts_on: value,

      ends_on:
        !previous.ends_on ||
        previous.ends_on < value
          ? value
          : previous.ends_on,
    }))
  }

  /* Close Dialog */

  function handleClose() {
    if (busy) return

    onClose?.()
  }

  /* Save Event */

  async function handleSubmit(eventObject) {
    eventObject.preventDefault()

    if (busy) return

    setSaving(true)
    setError('')

    try {
      const savedEvent = editing

        ? await updateCalendarEvent(
            event.id,
            form
          )

        : await createCalendarEvent(form)

      onSaved?.(savedEvent)
      onClose?.()
    } catch (err) {
      setError(
        err.message || 'Unable to save event.'
      )
    } finally {
      setSaving(false)
    }
  }

  /* Delete Event */

  async function handleDelete() {
    if (!editing || busy) return

    setDeleting(true)
    setError('')

    try {
      await deleteCalendarEvent(event.id)

      onDeleted?.(event.id)
      onClose?.()
    } catch (err) {
      setError(
        err.message || 'Unable to delete event.'
      )
    } finally {
      setDeleting(false)
    }
  }

  const selectedCategory =
    EVENT_CATEGORIES.find(
      (item) => item.value === form.category
    )

  return (
    <Modal
      open={open}
      onClose={handleClose}
      closeOnBackdrop={!busy}
      title={editing ? 'Edit event' : 'New event'}
      size="lg"
      footer={
        <div
          className="
            flex w-full flex-wrap
            items-center gap-2
          "
        >

          {/* Delete Event */}

          {editing && (
            <Button
              variant="danger"
              size="md"
              icon={Trash2}
              disabled={busy}
              onClick={() =>
                setConfirmDelete(true)
              }
            >
              Delete
            </Button>
          )}

          <div className="flex-1" />

          {/* Cancel */}

          <Button
            variant="outline"
            disabled={busy}
            onClick={handleClose}
          >
            Cancel
          </Button>

          {/* Save */}

          <Button
            type="submit"
            form={formId}
            icon={Save}
            loading={saving}
            disabled={deleting || confirmDelete}
          >
            {editing ? 'Save changes' : 'Create event'}
          </Button>

        </div>
      }
    >

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="
            mb-4 flex items-start gap-2
            rounded-control
            border border-danger/20
            bg-danger-light p-3
            text-xs text-danger
          "
        >

          <AlertCircle
            size={16}
            className="shrink-0"
            aria-hidden="true"
          />

          <span>{error}</span>

        </div>
      )}

      {/* Delete Confirmation */}

      {confirmDelete && (
        <div
          className="
            motion-fade mb-4
            space-y-3 rounded-control
            border border-danger/20
            bg-danger-light p-4
          "
        >

          <h3 className="text-sm font-semibold text-danger">
            Delete this event?
          </h3>

          <p className="text-xs text-secondary">
            This action cannot be undone.
          </p>

          <div className="flex justify-end gap-2">

            <Button
              variant="outline"
              size="sm"
              disabled={deleting}
              onClick={() =>
                setConfirmDelete(false)
              }
            >
              Keep event
            </Button>

            <Button
              variant="danger"
              size="sm"
              loading={deleting}
              onClick={handleDelete}
            >
              Delete event
            </Button>

          </div>

        </div>
      )}

      {/* Event Form */}

      <form
        id={formId}
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* Event Title */}

        <Input
          label="Event title"
          value={form.title}
          placeholder="Enter event title"
          maxLength={150}
          required
          disabled={busy}
          onChange={(event) =>
            updateField(
              'title',
              event.target.value
            )
          }
        />

        {/* Event Category */}

        <div className="space-y-1.5">

          <label
            htmlFor={formId + '-category'}
            className="block text-xs font-semibold text-secondary"
          >
            Category
          </label>

          <div className="relative">

            <span
              aria-hidden="true"
              className="
                pointer-events-none
                absolute left-3 top-1/2
                h-2.5 w-2.5
                -translate-y-1/2
                rounded-full
              "
              style={{
                backgroundColor:
                  selectedCategory?.color ||
                  '#86A9FF',
              }}
            />

            <select
              id={formId + '-category'}
              value={form.category}
              disabled={busy}
              onChange={(event) =>
                updateField(
                  'category',
                  event.target.value
                )
              }
              className="
                glass-input h-10 w-full
                rounded-control
                border border-border
                pl-9 pr-3 text-sm
                outline-none
                focus:ring-2 focus:ring-info/15
              "
            >

              {EVENT_CATEGORIES.map((category) => (
                <option
                  key={category.value}
                  value={category.value}
                >
                  {category.label}
                </option>
              ))}

            </select>

          </div>

        </div>

        {/* Event Dates */}

        <div className="grid gap-4 sm:grid-cols-2">

          <Input
            label="Start date"
            type="date"
            value={form.starts_on}
            required
            disabled={busy}
            onChange={(event) =>
              handleStartDate(event.target.value)
            }
          />

          <Input
            label="End date"
            type="date"
            min={form.starts_on}
            value={form.ends_on}
            required
            disabled={busy}
            onChange={(event) =>
              updateField(
                'ends_on',
                event.target.value
              )
            }
          />

        </div>

        {/* All Day Option */}

        <label
          className="
            flex items-center gap-3
            rounded-control border border-border
            bg-white/[0.035] p-3
            text-xs font-semibold
            text-secondary
          "
        >

          <input
            type="checkbox"
            checked={form.all_day}
            disabled={busy}
            className="h-4 w-4 accent-info"
            onChange={(event) =>
              updateField(
                'all_day',
                event.target.checked
              )
            }
          />

          All-day event

        </label>

        {/* Event Times */}

        {!form.all_day && (
          <div
            className="
              motion-fade grid gap-4
              sm:grid-cols-2
            "
          >

            <Input
              label="Start time"
              type="time"
              value={form.start_time}
              required
              disabled={busy}
              onChange={(event) =>
                updateField(
                  'start_time',
                  event.target.value
                )
              }
            />

            <Input
              label="End time"
              type="time"
              value={form.end_time}
              disabled={busy}
              onChange={(event) =>
                updateField(
                  'end_time',
                  event.target.value
                )
              }
            />

          </div>
        )}

        {/* Event Description */}

        <div className="space-y-1.5">

          <label
            htmlFor={formId + '-description'}
            className="block text-xs font-semibold text-secondary"
          >
            Description
          </label>

          <textarea
            id={formId + '-description'}
            value={form.description}
            rows={4}
            placeholder="Add event details..."
            disabled={busy}
            onChange={(event) =>
              updateField(
                'description',
                event.target.value
              )
            }
            className="
              glass-input w-full
              resize-y rounded-control
              border border-border
              p-3 text-sm
              text-foreground
              outline-none
              focus:ring-2 focus:ring-info/15
            "
          />

        </div>

      </form>

    </Modal>
  )
}