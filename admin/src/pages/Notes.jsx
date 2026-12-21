import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  Plus,
  Trash2,
  AlertCircle,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'

import NotesList from '../components/notes/NotesList'
import NoteEditor from '../components/notes/NoteEditor'

import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
} from '../services/notesService'

const AUTO_SAVE_DELAY = 700

/* ========================================
   NOTES PAGE
======================================== */

export default function Notes() {
  const [notes, setNotes] = useState([])

  const [selectedId, setSelectedId] = useState(null)

  const [loading, setLoading] = useState(true)

  const [creating, setCreating] = useState(false)

  const [deleting, setDeleting] = useState(false)

  const [error, setError] = useState('')

  const [deleteError, setDeleteError] = useState('')

  const [noteToDelete, setNoteToDelete] =
    useState(null)

  const [saveStatuses, setSaveStatuses] =
    useState({})

  const [refreshKey, setRefreshKey] =
    useState(0)

  /* ========================================
     AUTO SAVE REFERENCES
  ======================================== */

  const mountedRef = useRef(true)

  const pendingRef = useRef(new Map())

  const timersRef = useRef(new Map())

  const inFlightRef = useRef(new Map())

  /* Selected Note */

  const selectedNote =
    notes.find(
      (note) => note.id === selectedId
    ) || null

  const selectedStatus =
    saveStatuses[selectedId] || {}

  /* ========================================
     SAVE STATUS MANAGEMENT
  ======================================== */

  const updateStatus = useCallback(
    (noteId, changes) => {
      if (!mountedRef.current) return

      setSaveStatuses((previous) => ({
        ...previous,

        [noteId]: {
          ...previous[noteId],
          ...changes,
        },
      }))
    },
    []
  )

  /* Clear Auto Save Timer */

  const clearSaveTimer = useCallback(
    (noteId) => {
      const timer =
        timersRef.current.get(noteId)

      if (timer !== undefined) {
        window.clearTimeout(timer)

        timersRef.current.delete(noteId)
      }
    },
    []
  )

  /* ========================================
     SAVE NOTE
  ======================================== */

  const saveNote = useCallback(
    (noteId) => {
      clearSaveTimer(noteId)

      /* Avoid Overlapping Requests */

      const currentSave =
        inFlightRef.current.get(noteId)

      if (currentSave) {
        return currentSave
      }

      if (!pendingRef.current.has(noteId)) {
        return Promise.resolve(true)
      }

      /* Process Pending Changes */

      async function processSave() {
        updateStatus(noteId, {
          saving: true,
          dirty: true,
          error: '',
        })

        try {
          while (
            pendingRef.current.has(noteId)
          ) {
            const changes =
              pendingRef.current.get(noteId)

            pendingRef.current.delete(noteId)

            try {
              const savedNote = await updateNote(
                noteId,
                changes
              )

              /* Preserve Newer Local Changes */

              const newerChanges =
                pendingRef.current.get(noteId) || {}

              if (mountedRef.current) {
                setNotes((previous) =>
                  previous.map((note) =>

                    note.id === noteId

                      ? {
                          ...savedNote,
                          ...newerChanges,
                        }

                      : note
                  )
                )
              }
            } catch (err) {

              /* Restore Unsaved Changes */

              const newerChanges =
                pendingRef.current.get(noteId) || {}

              pendingRef.current.set(
                noteId,
                {
                  ...changes,
                  ...newerChanges,
                }
              )

              throw err
            }
          }

          updateStatus(noteId, {
            saving: false,
            dirty: false,
            error: '',
          })

          return true

        } catch (err) {
          updateStatus(noteId, {
            saving: false,
            dirty: true,

            error:
              err.message ||
              'Unable to save note.',
          })

          return false

        } finally {
          inFlightRef.current.delete(noteId)
        }
      }

      const request = processSave()

      inFlightRef.current.set(
        noteId,
        request
      )

      return request
    },
    [clearSaveTimer, updateStatus]
  )

  /* ========================================
     LOAD NOTES
  ======================================== */

  useEffect(() => {
    let active = true

    async function loadNotes() {
      setLoading(true)
      setError('')

      try {
        const data = await getNotes()

        if (!active) return

        setNotes(data)

        setSelectedId((previous) => {

          const exists = data.some(
            (note) => note.id === previous
          )

          return exists
            ? previous
            : data[0]?.id || null
        })

      } catch (err) {
        if (active) {
          setError(
            err.message ||
            'Unable to load notes.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadNotes()

    return () => {
      active = false
    }
  }, [refreshKey])

  /* ========================================
     UNSAVED CHANGES PROTECTION
  ======================================== */

  useEffect(() => {
    mountedRef.current = true

    function handleBeforeUnload(event) {

      const hasUnsavedNotes =
        pendingRef.current.size > 0 ||
        inFlightRef.current.size > 0

      if (hasUnsavedNotes) {
        event.preventDefault()
        event.returnValue = ''
      }
    }

    window.addEventListener(
      'beforeunload',
      handleBeforeUnload
    )

    return () => {
      mountedRef.current = false

      window.removeEventListener(
        'beforeunload',
        handleBeforeUnload
      )

      /* Clear Pending Timers */

      for (const timer of timersRef.current.values()) {
        window.clearTimeout(timer)
      }

      timersRef.current.clear()

      /* Attempt to Save Remaining Changes */

      for (const noteId of pendingRef.current.keys()) {
        saveNote(noteId)
      }
    }
  }, [saveNote])

  /* ========================================
     HANDLE NOTE CHANGES
  ======================================== */

  function handleNoteChange(
    noteId,
    changes
  ) {

    /* Immediate Interface Update */

    setNotes((previous) =>
      previous.map((note) =>

        note.id === noteId

          ? {
              ...note,
              ...changes,
            }

          : note
      )
    )

    /* Queue Database Updates */

    const pending =
      pendingRef.current.get(noteId) || {}

    pendingRef.current.set(
      noteId,
      {
        ...pending,
        ...changes,
      }
    )

    updateStatus(noteId, {
      dirty: true,
      error: '',
    })

    /* Reset Auto Save Delay */

    clearSaveTimer(noteId)

    const timer = window.setTimeout(
      () => {
        saveNote(noteId)
      },
      AUTO_SAVE_DELAY
    )

    timersRef.current.set(
      noteId,
      timer
    )
  }

  /* ========================================
     SELECT NOTE
  ======================================== */

  function handleSelectNote(noteId) {
    if (noteId === selectedId) return

    if (selectedId) {
      saveNote(selectedId)
    }

    setSelectedId(noteId)
  }

  /* ========================================
     CREATE NOTE
  ======================================== */

  async function handleCreateNote() {
    if (creating) return

    if (selectedId) {
      saveNote(selectedId)
    }

    setCreating(true)
    setError('')

    try {
      const note = await createNote({
        title: 'Untitled',
      })

      setNotes((previous) => [
        note,
        ...previous,
      ])

      setSelectedId(note.id)

    } catch (err) {
      setError(
        err.message ||
        'Unable to create note.'
      )
    } finally {
      setCreating(false)
    }
  }

  /* ========================================
     DELETE NOTE
  ======================================== */

  function openDeleteModal(note) {
    setNoteToDelete(note)
    setDeleteError('')
  }

  function closeDeleteModal() {
    if (deleting) return

    setNoteToDelete(null)
    setDeleteError('')
  }

  async function handleDeleteNote() {
    if (!noteToDelete || deleting) return

    const noteId = noteToDelete.id

    setDeleting(true)
    setDeleteError('')

    try {
      /* Finish Any Existing Save Request */

      await saveNote(noteId)

      await deleteNote(noteId)

      /* Remove Pending Changes */

      clearSaveTimer(noteId)

      pendingRef.current.delete(noteId)

      /* Update Notes */

      setNotes((previous) =>
        previous.filter(
          (note) => note.id !== noteId
        )
      )

      setSaveStatuses((previous) => {
        const next = { ...previous }

        delete next[noteId]

        return next
      })

      /* Select Another Note */

      if (selectedId === noteId) {
        const nextNote = notes.find(
          (note) => note.id !== noteId
        )

        setSelectedId(
          nextNote?.id || null
        )
      }

      setNoteToDelete(null)

    } catch (err) {

      setDeleteError(
        err.message ||
        'Unable to delete note.'
      )

    } finally {
      setDeleting(false)
    }
  }

  /* ========================================
     PAGE LAYOUT
  ======================================== */

  return (
    <div className="space-y-4">

      {/* Page Header */}

      <PageHeader
        title="Notes"
        actions={
          <Button
            icon={Plus}
            loading={creating}
            disabled={loading}
            onClick={handleCreateNote}
          >
            New note
          </Button>
        }
      />

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="
            flex flex-wrap items-center
            gap-3 rounded-panel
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

          <span className="flex-1">
            {error}
          </span>

          {!notes.length && (
            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() =>
                setRefreshKey(
                  (previous) => previous + 1
                )
              }
            >
              Retry
            </Button>
          )}

        </div>
      )}

      {/* Notes Workspace */}

      <div
        className="
          grid grid-cols-1
          items-start gap-4
          lg:grid-cols-[260px_minmax(0,1fr)]
          2xl:grid-cols-[300px_minmax(0,1fr)]
        "
      >

        {/* Notes List */}

        <NotesList
          notes={notes}
          selectedId={selectedId}
          loading={loading}
          onSelect={handleSelectNote}
        />

        {/* Note Editor */}

        <NoteEditor
          key={selectedId || 'empty'}
          note={selectedNote}
          saving={selectedStatus.saving || false}
          dirty={selectedStatus.dirty || false}
          error={selectedStatus.error || ''}
          onChange={handleNoteChange}
          onSave={saveNote}
          onDelete={openDeleteModal}
        />

      </div>

      {/* Delete Confirmation Dialog */}

      <Modal
        open={Boolean(noteToDelete)}
        onClose={closeDeleteModal}
        closeOnBackdrop={!deleting}
        title="Delete note"
        size="sm"
        footer={
          <>

            <Button
              variant="outline"
              disabled={deleting}
              onClick={closeDeleteModal}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              icon={Trash2}
              loading={deleting}
              onClick={handleDeleteNote}
            >
              Delete note
            </Button>

          </>
        }
      >

        <p className="text-sm text-secondary">

          Are you sure you want to delete{' '}

          <span className="font-semibold text-foreground">

            {noteToDelete?.title || 'Untitled'}

          </span>

          ? This action cannot be undone.

        </p>

        {deleteError && (
          <p
            role="alert"
            className="
              mt-3 rounded-control
              bg-danger-light p-3
              text-xs text-danger
            "
          >
            {deleteError}
          </p>
        )}

      </Modal>

    </div>
  )
}