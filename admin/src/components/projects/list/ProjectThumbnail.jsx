import {
  useId,
  useRef,
  useState,
} from 'react'

import {
  ImageIcon,
  Maximize,
  Minimize,
  X,
  ZoomIn,
} from 'lucide-react'

import { cn } from '../../../utils/cn'

/* ========================================
   PROJECT THUMBNAIL AND IMAGE PREVIEW
======================================== */

export default function ProjectThumbnail({
  src,
  title,
  className,
}) {
  const dialogRef = useRef(null)

  const titleId = useId()

  const [failedSrc, setFailedSrc] =
    useState(null)

  const [expanded, setExpanded] =
    useState(false)

  const [previewError, setPreviewError] =
    useState(false)

  const showImage =
    Boolean(src) && failedSrc !== src

  const projectTitle =
    title || 'Project image'

  /* ========================================
     PREVIEW ACTIONS
  ======================================== */

  function openPreview() {
    if (!showImage) return

    setExpanded(false)
    setPreviewError(false)

    dialogRef.current?.showModal()
  }

  function closePreview() {
    dialogRef.current?.close()
  }

  function handleClose() {
    setExpanded(false)
    setPreviewError(false)
  }

  /* ========================================
     THUMBNAIL STYLING
  ======================================== */

  const thumbnailClass = cn(
    'group relative flex h-12 w-16 shrink-0',
    'items-center justify-center',
    'overflow-hidden rounded-control',
    'border border-border bg-black/15',
    'transition-colors duration-100',
    'hover:border-border-strong',
    className
  )

  return (
    <>

      {/* Project Thumbnail */}

      {showImage ? (

        <button
          type="button"
          title="Preview project image"
          aria-label={`Preview ${projectTitle}`}
          onClick={openPreview}
          className={cn(
            thumbnailClass,
            'cursor-zoom-in'
          )}
        >

          <img
            src={src}
            alt={`${projectTitle} cover`}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() =>
              setFailedSrc(src)
            }
            className="
              h-full w-full object-cover
            "
          />

          {/* Thumbnail Hover Overlay */}

          <span
            className="
              pointer-events-none
              absolute inset-0
              flex items-center justify-center
              bg-black/45
              opacity-0
              transition-opacity duration-100
              group-hover:opacity-100
              group-focus-visible:opacity-100
            "
          >

            <ZoomIn
              size={19}
              strokeWidth={1.7}
              className="text-white"
              aria-hidden="true"
            />

          </span>

        </button>

      ) : (

        /* Missing Image Placeholder */

        <div
          className={thumbnailClass}
          title="No cover image available"
        >

          <ImageIcon
            size={19}
            strokeWidth={1.5}
            className="text-muted"
            aria-hidden="true"
          />

        </div>

      )}

      {/* ====================================
          IMAGE PREVIEW DIALOG
      ==================================== */}

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={handleClose}
        onClick={(event) => {
          if (
            event.target === event.currentTarget
          ) {
            closePreview()
          }
        }}
        className={cn(
          'glass-modal glass-dialog',
          'fixed inset-0 m-auto',
          'overflow-hidden border border-border',
          'bg-[#26272c]! text-foreground',
          'shadow-dialog',
          'open:flex flex-col',
          'backdrop:bg-black/75',

          expanded
            ? `
              h-dvh w-screen
              max-h-none max-w-none
              rounded-none!
            `
            : `
              w-[calc(100vw_-_2rem)]
              max-w-4xl
              max-h-[calc(100dvh_-_2rem)]
              rounded-dialog
            `
        )}
      >

        {/* Preview Toolbar */}

        <div
          className="
            flex shrink-0
            items-center justify-between
            gap-3 border-b border-border
            px-4 py-3
          "
        >

          <h2
            id={titleId}
            className="
              min-w-0 truncate
              text-sm font-semibold
              text-foreground
            "
            title={projectTitle}
          >
            {projectTitle}
          </h2>

          {/* Preview Controls */}

          <div className="flex shrink-0 items-center gap-2">

            <button
              type="button"
              title={
                expanded
                  ? 'Restore size'
                  : 'Full-screen preview'
              }
              aria-label={
                expanded
                  ? 'Restore size'
                  : 'Full-screen preview'
              }
              aria-pressed={expanded}
              onClick={() =>
                setExpanded(
                  (previous) => !previous
                )
              }
              className="
                flex h-8 w-8
                items-center justify-center
                rounded-control
                border border-border
                text-secondary
                transition-colors duration-100
                hover:bg-white/[0.08]
                hover:text-foreground
              "
            >

              {expanded ? (
                <Minimize
                  size={16}
                  aria-hidden="true"
                />
              ) : (
                <Maximize
                  size={16}
                  aria-hidden="true"
                />
              )}

            </button>

            {/* Close Preview */}

            <button
              type="button"
              title="Close preview"
              aria-label="Close preview"
              onClick={closePreview}
              className="
                flex h-8 w-8
                items-center justify-center
                rounded-control
                border border-border
                text-secondary
                transition-colors duration-100
                hover:bg-danger-light
                hover:text-danger
              "
            >

              <X
                size={17}
                aria-hidden="true"
              />

            </button>

          </div>

        </div>

        {/* Preview Image */}

        <div
          className={cn(
            'flex min-h-0 min-w-0',
            'items-center justify-center',
            'overflow-hidden bg-black/25',
            'p-3 sm:p-4',

            expanded
              ? 'flex-1'
              : 'max-h-[80dvh]'
          )}
        >

          {previewError || !src ? (

            <div
              className="
                flex min-h-[180px] w-full
                flex-col items-center
                justify-center gap-3
              "
            >

              <ImageIcon
                size={32}
                strokeWidth={1.5}
                className="text-muted"
                aria-hidden="true"
              />

              <p className="text-sm text-muted">
                Image unavailable
              </p>

            </div>

          ) : (

            <img
              src={src}
              alt={`${projectTitle} preview`}
              draggable={false}
              onError={() =>
                setPreviewError(true)
              }
              className={cn(
                'min-h-0 min-w-0',
                'rounded-control object-contain',

                expanded
                  ? 'h-full w-full'
                  : 'max-h-[70dvh] max-w-full'
              )}
            />

          )}

        </div>

      </dialog>

    </>
  )
}