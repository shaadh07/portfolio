
import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../utils/cn'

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

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  function handleCancel(event) {
    event.preventDefault()
    onClose?.()
  }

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
        'fixed inset-0 m-auto',
        'max-h-[90dvh] w-[calc(100%-2rem)]',
        'overflow-y-auto rounded-dialog',
        'glass-dialog glass-modal border border-white/70',
        'p-0 text-foreground shadow-dialog',
        sizes[size],
        className
      )}
    >
      <div>

        <header className="flex items-start justify-between gap-4 border-b border-border p-5">

          <div>
            <h2
              id={titleId}
              className="text-lg font-semibold"
            >
              {title}
            </h2>

            {description && (
              <p
                id={descriptionId}
                className="mt-1 text-sm text-muted"
              >
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-control p-2 text-muted transition-colors hover:bg-white/80 hover:text-foreground"
          >
            <X size={18} />
          </button>

        </header>

        <div className="p-5">
          {children}
        </div>

        {footer && (
          <footer className="flex flex-wrap justify-end gap-2 border-t border-border p-5">
            {footer}
          </footer>
        )}

      </div>
    </dialog>
  )
}
