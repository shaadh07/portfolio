import { useState } from 'react'

import {
  Search,
  Pin,
  NotebookPen,
  X,
} from 'lucide-react'

import Card, {
  CardHeader,
  CardContent,
} from '../ui/Card'

import Spinner from '../ui/Spinner'

import { cn } from '../../utils/cn'

import {
  NOTE_COLORS,
} from '../../services/notesService'

/* ========================================
   NOTE HELPERS
======================================== */

function formatNoteDate(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toLocaleDateString(
    'en-GB',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  )
}

function getNoteColor(value) {
  return (
    NOTE_COLORS.find(
      (item) => item.value === value
    )?.color || '#C5C3CA'
  )
}

/* ========================================
   NOTE LIST ITEM
======================================== */

function NoteItem({
  note,
  selected,
  onSelect,
}) {
  const color = getNoteColor(note.color)

  const preview = (note.content || '')
    .replace(/\s+/g, ' ')
    .trim()

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() =>
        onSelect?.(note.id)
      }
      className={cn(
        'w-full min-w-0 text-left',
        'rounded-control border',
        'p-3 transition-colors',

        selected
          ? 'border-info/50 bg-white/10'
          : 'border-border bg-white/[0.025] hover:bg-white/[0.07]'
      )}
    >

      {/* Note Heading */}

      <div className="flex items-center gap-2">

        <span
          aria-hidden="true"
          className="
            h-2 w-2 shrink-0
            rounded-full
          "
          style={{
            backgroundColor: color,
          }}
        />

        <h3
          className="
            min-w-0 flex-1 truncate
            text-xs font-semibold
            text-foreground
          "
        >
          {note.title || 'Untitled'}
        </h3>

        {note.is_pinned && (
          <Pin
            size={13}
            strokeWidth={1.7}
            className="shrink-0 text-warning"
            aria-label="Pinned note"
          />
        )}

      </div>

      {/* Note Preview */}

      <p
        className="
          mt-2 line-clamp-2
          break-words
          text-[11px] leading-relaxed
          text-secondary
        "
      >

        {preview || 'Empty note'}

      </p>

      {/* Last Modified */}

      <p
        className="
          mt-2 text-[10px]
          text-muted
          tabular-nums
        "
      >
        {formatNoteDate(note.updated_at)}
      </p>

    </button>
  )
}

/* ========================================
   NOTES GROUP
======================================== */

function NotesGroup({
  title,
  notes,
  selectedId,
  onSelect,
}) {
  if (!notes.length) return null

  return (
    <section className="space-y-2">

      <h3
        className="
          px-1 text-[10px]
          font-semibold uppercase
          tracking-wider text-muted
        "
      >
        {title}
      </h3>

      <div className="space-y-2">

        {notes.map((note) => (
          <NoteItem
            key={note.id}
            note={note}
            selected={selectedId === note.id}
            onSelect={onSelect}
          />
        ))}

      </div>

    </section>
  )
}

/* ========================================
   NOTES LIST
======================================== */

export default function NotesList({
  notes = [],
  selectedId,
  loading = false,
  onSelect,
}) {
  const [search, setSearch] = useState('')

  const query = search.trim().toLowerCase()

  /* Search Notes */

  const filteredNotes = notes.filter(
    (note) => {
      const title =
        (note.title || '').toLowerCase()

      const content =
        (note.content || '').toLowerCase()

      return (
        title.includes(query) ||
        content.includes(query)
      )
    }
  )

  /* Sort by Last Updated */

  const sortedNotes = [...filteredNotes].sort(
    (first, second) =>
      new Date(second.updated_at).getTime() -
      new Date(first.updated_at).getTime()
  )

  /* Group Notes */

  const pinnedNotes = sortedNotes.filter(
    (note) => note.is_pinned
  )

  const regularNotes = sortedNotes.filter(
    (note) => !note.is_pinned
  )

  return (
    <Card>

      {/* Header */}

      <CardHeader
        className="
          flex items-center
          justify-between gap-2
        "
      >

        <h2 className="text-sm font-bold text-foreground">
          All notes
        </h2>

        <span
          className="
            rounded-md
            bg-white/[0.06]
            px-2 py-1
            text-[11px]
            text-muted
          "
        >
          {notes.length}
        </span>

      </CardHeader>

      <CardContent className="space-y-4">

        {/* Search */}

        <div className="relative">

          <Search
            size={15}
            strokeWidth={1.8}
            aria-hidden="true"
            className="
              pointer-events-none
              absolute left-3 top-1/2
              -translate-y-1/2
              text-muted
            "
          />

          <input
            type="search"
            aria-label="Search notes"
            placeholder="Search notes..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="
              glass-input h-10 w-full
              rounded-control
              border border-border
              pl-9 pr-9
              text-xs text-foreground
              outline-none
              focus:ring-2 focus:ring-info/15
              [&::-webkit-search-cancel-button]:appearance-none
            "
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch('')}
              className="
                absolute right-2 top-1/2
                flex h-7 w-7
                -translate-y-1/2
                items-center justify-center
                rounded-md text-muted
                hover:bg-white/10
                hover:text-foreground
              "
            >

              <X
                size={14}
                aria-hidden="true"
              />

            </button>
          )}

        </div>

        {/* Loading State */}

        {loading && !notes.length ? (

          <div className="flex justify-center py-12">

            <Spinner label="Loading notes..." />

          </div>

        ) : !filteredNotes.length ? (

          /* Empty State */

          <div
            className="
              flex flex-col
              items-center justify-center
              gap-3 py-12 text-center
            "
          >

            <NotebookPen
              size={28}
              strokeWidth={1.5}
              className="text-muted"
              aria-hidden="true"
            />

            <p className="text-xs text-muted">

              {query
                ? 'No matching notes'
                : 'No notes yet'}

            </p>

          </div>

        ) : (

          /* Note Groups */

          <div
            className="
              max-h-[500px]
              space-y-5
              overflow-y-auto
              pr-1
            "
          >

            <NotesGroup
              title="Pinned"
              notes={pinnedNotes}
              selectedId={selectedId}
              onSelect={onSelect}
            />

            <NotesGroup
              title={pinnedNotes.length ? 'Others' : 'Notes'}
              notes={regularNotes}
              selectedId={selectedId}
              onSelect={onSelect}
            />

          </div>

        )}

      </CardContent>

    </Card>
  )
}