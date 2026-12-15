
import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

import Sidebar from './Sidebar'

export default function MobileSidebar({
  open,
  onClose,
}) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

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

  function handleCancel(event) {
    event.preventDefault()
    onClose()
  }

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
        fixed inset-y-0 left-0 right-auto
        m-0 h-dvh max-h-none
        w-[calc(100%-3rem)] max-w-64
        glass-mobile-menu overflow-visible border-0
        bg-transparent p-0
        lg:hidden
      "
    >
      <div className="relative h-full w-full">

        <Sidebar
          className="max-w-full rounded-none"
          onNavigate={onClose}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="
            absolute left-full top-3 ml-2
            flex h-9 w-9 items-center
            justify-center rounded-full
            bg-primary text-white
            transition-colors hover:bg-primary-hover
          "
        >
          <X size={20} aria-hidden="true" />
        </button>

      </div>
    </dialog>
  )
}
