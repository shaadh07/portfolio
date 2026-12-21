import { useRef } from 'react'

import {
  NotebookPen,
  Pin,
  PinOff,
  Trash2,
  Save,
  Bold,
  Italic,
  Heading2,
  List,
  ListChecks,
  Check,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import Card, {
  CardHeader,
  CardContent,
} from '../ui/Card'

import Button from '../ui/Button'

import { cn } from '../../utils/cn'

import {
  NOTE_COLORS,
} from '../../services/notesService'

/* ========================================
   EDITOR TOOLBAR BUTTON
======================================== */

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  active = false,
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex h-8 w-8 shrink-0',
        'items-center justify-center',
        'rounded-control',
        'text-secondary transition-colors',

        active
          ? 'bg-white/15 text-foreground'
          : 'hover:bg-white/10 hover:text-foreground'
      )}
    >

      <Icon
        size={16}
        strokeWidth={1.8}
        aria-hidden="true"
      />

    </button>
  )
}

/* ========================================
   SAVE STATUS
======================================== */

function SaveStatus({
  saving,
  dirty,
  error,
}) {
  if (error) {
    return (
      <div
        role="alert"
        className="
          flex items-center gap-2
          text-[11px] text-danger
        "
      >

        <AlertCircle
          size={13}
          aria-hidden="true"
        />

        Unable to save

      </div>
    )
  }

  if (saving) {
    return (
      <div
        role="status"
        className="
          flex items-center gap-2
          text-[11px] text-muted
        "
      >

        <LoaderCircle
          size={13}
          className="animate-spin"
          aria-hidden="true"
        />

        Saving...

      </div>
    )
  }

  if (dirty) {
    return (
      <span className="text-[11px] text-muted">
        Unsaved changes
      </span>
    )
  }

  return (
    <div
      role="status"
      className="
        flex items-center gap-2
        text-[11px] text-success
      "
    >

      <Check
        size={13}
        strokeWidth={1.8}
        aria-hidden="true"
      />

      Saved

    </div>
  )
}

/* ========================================
   NOTE EDITOR
======================================== */

export default function NoteEditor({
  note,
  saving = false,
  dirty = false,
  error = '',
  onChange,
  onSave,
  onDelete,
}) {
  const textareaRef = useRef(null)

  /* ========================================
     EMPTY EDITOR
  ======================================== */

  if (!note) {
    return (
      <Card>

        <CardContent
          className="
            flex min-h-[440px]
            flex-col items-center
            justify-center gap-3
            text-center
          "
        >

          <NotebookPen
            size={36}
            strokeWidth={1.4}
            className="text-muted"
            aria-hidden="true"
          />

          <h2 className="text-sm font-semibold text-secondary">
            Select or create a note
          </h2>

        </CardContent>

      </Card>
    )
  }

  /* ========================================
     NOTE CHANGES
  ======================================== */

  function updateField(field, value) {
    onChange?.(note.id, {
      [field]: value,
    })
  }

  /* Pin or Unpin */

  function togglePinned() {
    updateField(
      'is_pinned',
      !note.is_pinned
    )
  }

  /* ========================================
     TEXT FORMATTING
  ======================================== */

  function applyFormat(type) {
    const textarea = textareaRef.current

    if (!textarea) return

    const content = note.content || ''

    const start = textarea.selectionStart

    const end = textarea.selectionEnd

    const selected = content.slice(start, end)

    let replacement = ''

    let selectionStart = start

    let selectionEnd = start

    switch (type) {
      case 'bold': {
        const text = selected || 'Bold text'

        replacement = '**' + text + '**'

        selectionStart = start + 2

        selectionEnd =
          selectionStart + text.length

        break
      }

      case 'italic': {
        const text = selected || 'Italic text'

        replacement = '*' + text + '*'

        selectionStart = start + 1

        selectionEnd =
          selectionStart + text.length

        break
      }

      case 'heading': {
        const text = selected || 'Heading'

        replacement =
          (start > 0 &&
          content[start - 1] !== '\n'
            ? '\n'
            : '') +
          '## ' +
          text +
          '\n'

        selectionStart = start

        selectionEnd =
          start + replacement.length

        break
      }

      case 'bullet': {
        const text = selected || ''

        replacement =
          (start > 0 &&
          content[start - 1] !== '\n'
            ? '\n'
            : '') +
          '- ' +
          text

        selectionStart =
          start + replacement.length

        selectionEnd = selectionStart

        break
      }

      case 'checklist': {
        const text = selected || ''

        replacement =
          (start > 0 &&
          content[start - 1] !== '\n'
            ? '\n'
            : '') +
          '- [ ] ' +
          text

        selectionStart =
          start + replacement.length

        selectionEnd = selectionStart

        break
      }

      default:
        return
    }

    const nextContent =
      content.slice(0, start) +
      replacement +
      content.slice(end)

    updateField('content', nextContent)

    requestAnimationFrame(() => {
      textareaRef.current?.focus()

      textareaRef.current?.setSelectionRange(
        selectionStart,
        selectionEnd
      )
    })
  }

  /* Keyboard Save Shortcut */

  function handleKeyDown(event) {
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === 's'
    ) {
      event.preventDefault()

      onSave?.(note.id)
    }
  }

  /* ========================================
     EDITOR INTERFACE
  ======================================== */

  return (
    <Card className="motion-note">

      {/* Editor Header */}

      <CardHeader
        className="
          flex flex-wrap items-center
          justify-between gap-3
        "
      >

        <div className="flex items-center gap-2">

          <NotebookPen
            size={17}
            strokeWidth={1.7}
            className="text-secondary"
            aria-hidden="true"
          />

          <h2 className="text-sm font-bold text-foreground">
            Note editor
          </h2>

        </div>

        {/* Editor Actions */}

        <div className="flex items-center gap-1">

          <ToolbarButton
            icon={note.is_pinned ? PinOff : Pin}
            label={
              note.is_pinned
                ? 'Unpin note'
                : 'Pin note'
            }
            active={note.is_pinned}
            onClick={togglePinned}
          />

          <button
            type="button"
            title="Delete note"
            aria-label="Delete note"
            onClick={() =>
              onDelete?.(note)
            }
            className="
              flex h-8 w-8
              items-center justify-center
              rounded-control
              text-danger
              transition-colors
              hover:bg-danger-light
            "
          >

            <Trash2
              size={16}
              strokeWidth={1.7}
              aria-hidden="true"
            />

          </button>

          <div className="mx-1 h-5 w-px bg-border" />

          <Button
            variant="outline"
            size="sm"
            icon={Save}
            loading={saving}
            disabled={!dirty && !error}
            onClick={() =>
              onSave?.(note.id)
            }
          >
            Save
          </Button>

        </div>

      </CardHeader>

      <div onKeyDown={handleKeyDown}>

        {/* Note Title */}

        <div className="px-5 pb-3 pt-5">

          <input
            aria-label="Note title"
            placeholder="Untitled"
            value={note.title || ''}
            maxLength={150}
            onChange={(event) =>
              updateField(
                'title',
                event.target.value
              )
            }
            onBlur={() =>
              onSave?.(note.id)
            }
            className="
              w-full border-0
              bg-transparent
              text-xl font-bold
              tracking-tight
              text-foreground
              outline-none
              placeholder:text-muted
            "
          />

        </div>

        {/* Formatting Toolbar */}

        <div
          className="
            flex flex-wrap items-center
            justify-between gap-2
            border-y border-border
            bg-white/[0.025]
            px-4 py-2
          "
        >

          <div className="flex items-center gap-1">

            <ToolbarButton
              icon={Bold}
              label="Bold"
              onClick={() =>
                applyFormat('bold')
              }
            />

            <ToolbarButton
              icon={Italic}
              label="Italic"
              onClick={() =>
                applyFormat('italic')
              }
            />

            <ToolbarButton
              icon={Heading2}
              label="Heading"
              onClick={() =>
                applyFormat('heading')
              }
            />

            <div className="mx-1 h-5 w-px bg-border" />

            <ToolbarButton
              icon={List}
              label="Bullet list"
              onClick={() =>
                applyFormat('bullet')
              }
            />

            <ToolbarButton
              icon={ListChecks}
              label="Checklist"
              onClick={() =>
                applyFormat('checklist')
              }
            />

          </div>

          {/* Note Colors */}

          <div className="flex items-center gap-2">

            {NOTE_COLORS.map((item) => (
              <button
                key={item.value}
                type="button"
                title={item.label + ' color'}
                aria-label={item.label + ' note color'}
                aria-pressed={
                  note.color === item.value
                }
                onClick={() =>
                  updateField(
                    'color',
                    item.value
                  )
                }
                className={cn(
                  'flex h-6 w-6',
                  'items-center justify-center',
                  'rounded-full',
                  'border border-transparent',

                  note.color === item.value &&
                    'border-white/60'
                )}
              >

                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

              </button>
            ))}

          </div>

        </div>

        {/* Note Content */}

        <CardContent>

          <textarea
            ref={textareaRef}
            aria-label="Note content"
            value={note.content || ''}
            placeholder="Write your thoughts..."
            onChange={(event) =>
              updateField(
                'content',
                event.target.value
              )
            }
            onBlur={() =>
              onSave?.(note.id)
            }
            className="
              min-h-[360px] w-full
              resize-y rounded-control
              border border-transparent
              bg-transparent p-2
              text-sm leading-loose
              text-foreground
              outline-none
              placeholder:text-muted
              focus:border-border
            "
          />

          {error && (
            <div
              role="alert"
              className="
                mt-3 rounded-control
                border border-danger/20
                bg-danger-light p-3
                text-xs text-danger
              "
            >
              {error}
            </div>
          )}

        </CardContent>

      </div>

      {/* Save Status Footer */}

      <div
        className="
          flex flex-wrap items-center
          justify-between gap-3
          border-t border-border
          px-4 py-3
        "
      >

        <SaveStatus
          saving={saving}
          dirty={dirty}
          error={error}
        />

        <span className="text-[11px] text-muted tabular-nums">

          {(note.content || '').length} characters

        </span>

      </div>

    </Card>
  )
}