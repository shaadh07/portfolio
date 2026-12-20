import {
  useEffect,
  useRef,
} from 'react'

import { X } from 'lucide-react'

import Sidebar from './Sidebar'

export default function MobileSidebar({
  open,
  onClose,
}) {
  const dialogRef = useRef(null)

  /* Manage Dialog */

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  /* Prevent Background Scrolling */

  useEffect(() => {
    if (!open) return

    const previousOverflow =
      document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow =
        previousOverflow
    }
  }, [open])

  /* Close With Escape */

  function handleCancel(event) {
    event.preventDefault()
    onClose()
  }

  /* Close When Clicking Outside */

  function handleBackdrop(event) {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id="mobile-sidebar"
      aria-label="Mobile navigation"
      onCancel={handleCancel}
      onClick={handleBackdrop}
      className="
        glass-mobile-menu
        fixed inset-0 m-0
        h-dvh w-screen
        max-h-none max-w-none
        overflow-hidden
        border-0 bg-transparent p-0
        lg:hidden
      "
    >

      {/* Floating Sidebar */}

      <div
        className="
          absolute bottom-3 left-3 top-3
          w-[calc(100%_-_4.5rem)]
          max-w-[17rem]
        "
      >

        <Sidebar
          className="h-full w-full"
          onNavigate={onClose}
        />

        {/* Close Button */}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="
            absolute left-full top-0 ml-2
            flex h-10 w-10
            items-center justify-center
            rounded-full
            border border-white/15
            bg-surface text-foreground
            shadow-panel
            transition-colors duration-200
            hover:bg-white/20
          "
        >

          <X
            size={19}
            strokeWidth={1.8}
            aria-hidden="true"
          />

        </button>

      </div>

    </dialog>
  )
}