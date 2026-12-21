import { supabase } from '../lib/supabase'

/* ========================================
   NOTES CONFIGURATION
======================================== */

const TABLE = 'planner_notes'

export const NOTE_COLORS = [
  {
    value: 'default',
    label: 'Default',
    color: '#C5C3CA',
  },
  {
    value: 'blue',
    label: 'Blue',
    color: '#86A9FF',
  },
  {
    value: 'purple',
    label: 'Purple',
    color: '#B29AF5',
  },
  {
    value: 'green',
    label: 'Green',
    color: '#82D6A3',
  },
  {
    value: 'amber',
    label: 'Amber',
    color: '#F1C078',
  },
]

/* ========================================
   NOTE VALIDATION
======================================== */

function prepareNote(
  values = {},
  partial = false
) {
  const payload = {}

  /* Note Title */

  if (
    !partial ||
    Object.hasOwn(values, 'title')
  ) {
    const title =
      (values.title || '').trim() || 'Untitled'

    if (title.length > 150) {
      throw new Error(
        'Note title cannot exceed 150 characters.'
      )
    }

    payload.title = title
  }

  /* Note Content */

  if (
    !partial ||
    Object.hasOwn(values, 'content')
  ) {
    payload.content =
      values.content || ''
  }

  /* Note Color */

  if (
    !partial ||
    Object.hasOwn(values, 'color')
  ) {
    const color =
      values.color || 'default'

    if (
      !NOTE_COLORS.some(
        (item) => item.value === color
      )
    ) {
      throw new Error('Invalid note color.')
    }

    payload.color = color
  }

  /* Pinned Status */

  if (
    !partial ||
    Object.hasOwn(values, 'is_pinned')
  ) {
    payload.is_pinned =
      Boolean(values.is_pinned)
  }

  return payload
}

/* ========================================
   GET NOTES
======================================== */

export async function getNotes() {
  const notes = []

  const pageSize = 500

  for (
    let offset = 0;
    ;
    offset += pageSize
  ) {
    const { data, error } = await supabase

      .from(TABLE)

      .select('*')

      .order('is_pinned', {
        ascending: false,
      })

      .order('updated_at', {
        ascending: false,
      })

      .order('id', {
        ascending: false,
      })

      .range(
        offset,
        offset + pageSize - 1
      )

    if (error) throw error

    notes.push(...(data || []))

    if (!data || data.length < pageSize) {
      break
    }
  }

  return notes
}

/* ========================================
   CREATE NOTE
======================================== */

export async function createNote(values = {}) {
  const payload = prepareNote(values)

  const { data, error } = await supabase

    .from(TABLE)

    .insert(payload)

    .select()

    .single()

  if (error) throw error

  return data
}

/* ========================================
   UPDATE NOTE
======================================== */

export async function updateNote(
  noteId,
  values
) {
  if (!noteId) {
    throw new Error('Note ID is required.')
  }

  const payload = prepareNote(
    values,
    true
  )

  if (!Object.keys(payload).length) {
    throw new Error(
      'No note changes were provided.'
    )
  }

  const { data, error } = await supabase

    .from(TABLE)

    .update(payload)

    .eq('id', noteId)

    .select()

    .single()

  if (error) throw error

  return data
}

/* ========================================
   PIN OR UNPIN NOTE
======================================== */

export async function setNotePinned(
  noteId,
  pinned
) {
  return updateNote(noteId, {
    is_pinned: pinned,
  })
}

/* ========================================
   CHANGE NOTE COLOR
======================================== */

export async function setNoteColor(
  noteId,
  color
) {
  return updateNote(noteId, {
    color,
  })
}

/* ========================================
   DELETE NOTE
======================================== */

export async function deleteNote(noteId) {
  if (!noteId) {
    throw new Error('Note ID is required.')
  }

  const { data, error } = await supabase

    .from(TABLE)

    .delete()

    .eq('id', noteId)

    .select('id')

    .maybeSingle()

  if (error) throw error

  if (!data) {
    throw new Error(
      'Note not found or access denied.'
    )
  }

  return data.id
}