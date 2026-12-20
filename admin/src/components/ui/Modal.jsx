import {
  useEffect,
  useId,
  useRef,
} from 'react'

import { X } from 'lucide-react'

import { cn } from '../../utils/cn'

/* Modal Sizes */

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
  className,
}) {
  const dialogRef = useRef(null)

  const titleId = useId()
  const descriptionId = useId()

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

  /* Escape Key */

  function handleCancel(event) {
    event.preventDefault()
    onClose?.()
  }

  /* Background Click */

  function handleBackdrop(event) {
    if (
      closeOnBackdrop &&
      event.target === event.currentTarget
    ) {
      onClose?.()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={
        description ? descriptionId : undefined
      }
      onCancel={handleCancel}
      onClick={handleBackdrop}
      className={cn(
        'glass-dialog glass-modal',
        'fixed inset-0 m-auto',
        'max-h-[90dvh]',
        'w-[calc(100%_-_2rem)]',
        'overflow-y-auto',
        'rounded-dialog',
        'border border-border',
        'p-0 text-foreground',
        'shadow-dialog',

        sizes[size],

        className
      )}
    >

      <div>

        {/* Modal Header */}

        <header
          className="
            flex items-start justify-between
            gap-4 border-b border-border
            px-5 py-4
          "
        >

          <div className="min-w-0">

            <h2
              id={titleId}
              className="
                text-lg font-bold
                tracking-tight text-foreground
              "
            >
              {title}
            </h2>

            {description && (
              <p
                id={descriptionId}
                className="mt-1.5 text-xs text-muted"
              >
                {description}
              </p>
            )}

          </div>

          {/* Close Button */}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="
              flex h-8 w-8 shrink-0
              items-center justify-center
              rounded-control
              text-muted transition-colors
              hover:bg-white/10
              hover:text-foreground
            "
          >

            <X
              size={17}
              strokeWidth={1.8}
              aria-hidden="true"
            />

          </button>

        </header>

        {/* Modal Content */}

        <div className="min-w-0 p-5">
          {children}
        </div>

        {/* Modal Footer */}

        {footer && (
          <footer
            className="
              flex flex-wrap items-center
              justify-end gap-2
              border-t border-border
              bg-white/[0.02]
              px-5 py-4
            "
          >
            {footer}
          </footer>
        )}

      </div>

    </dialog>
  )
}