import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  FileText,
  LoaderCircle,
  ImageOff,
} from 'lucide-react'

import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

import { cn } from '../../utils/cn'

/* ========================================
   PDF DETECTION
======================================== */

function isPdfFile(src) {
  if (!src) return false

  try {
    const url = new URL(
      src,
      window.location.href
    )

    return url.pathname
      .toLowerCase()
      .endsWith('.pdf')
  } catch {
    return false
  }
}

/* ========================================
   PDF PREVIEW
======================================== */

function PdfPreview({ src, title }) {
  const canvasRef = useRef(null)

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState(false)

  useEffect(() => {
    let active = true

    let loadingTask = null
    let renderTask = null

    async function renderPdf() {
      setLoading(true)
      setError(false)

      try {
        /* Load PDF.js */

        const pdfjs = await import('pdfjs-dist')

        if (!active) return

        pdfjs.GlobalWorkerOptions.workerSrc =
          workerUrl

        /* Load PDF document */

        loadingTask = pdfjs.getDocument({
          url: src,
        })

        const pdf = await loadingTask.promise

        if (!active) return

        /* Retrieve first page */

        const page = await pdf.getPage(1)

        if (!active) return

        const canvas = canvasRef.current

        if (!canvas) return

        const context = canvas.getContext('2d')

        if (!context) {
          throw new Error(
            'Canvas is unavailable.'
          )
        }

        /* Calculate preview resolution */

        const originalViewport =
          page.getViewport({
            scale: 1,
          })

        const scale = Math.min(
          1200 / originalViewport.width,
          1200 / originalViewport.height,
          2
        )

        const viewport = page.getViewport({
          scale,
        })

        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)

        /* Render certificate */

        renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport,
          background: '#ffffff',
        })

        await renderTask.promise

        if (!active) return

        setLoading(false)

        page.cleanup()
      } catch (error) {
        if (!active) return

        console.error(
          'Certificate preview error:',
          error
        )

        setError(true)
        setLoading(false)
      }
    }

    renderPdf()

    return () => {
      active = false

      renderTask?.cancel()

      if (loadingTask) {
        loadingTask.destroy().catch(() => {})
      }
    }
  }, [src])

  return (
    <div
      className="
        relative flex h-full w-full
        items-center justify-center
        overflow-hidden
      "
    >

      {/* Loading */}

      {loading && (
        <div
          role="status"
          className="
            absolute inset-0
            flex items-center justify-center
          "
        >
          <LoaderCircle
            size={24}
            strokeWidth={1.6}
            className="animate-spin text-muted"
            aria-hidden="true"
          />

          <span className="sr-only">
            Loading certificate preview
          </span>
        </div>
      )}

      {/* Error */}

      {error && (
        <div
          className="
            flex flex-col
            items-center justify-center
            gap-2 text-muted
          "
        >
          <FileText
            size={34}
            strokeWidth={1.4}
            aria-hidden="true"
          />

          <span className="text-xs">
            Preview unavailable
          </span>
        </div>
      )}

      {/* PDF Canvas */}

      <canvas
        ref={canvasRef}
        role="img"
        aria-label={title || 'Certificate preview'}
        className={cn(
          'block h-full w-full',
          'object-contain',
          'transition-opacity duration-150',

          loading || error
            ? 'absolute opacity-0'
            : 'opacity-100'
        )}
      />

    </div>
  )
}

/* ========================================
   IMAGE PREVIEW
======================================== */

function ImagePreview({ src, title }) {
  const [error, setError] =
    useState(false)

  if (error) {
    return (
      <div
        className="
          flex h-full w-full
          flex-col items-center
          justify-center gap-2
          text-muted
        "
      >
        <ImageOff
          size={32}
          strokeWidth={1.5}
          aria-hidden="true"
        />

        <span className="text-xs">
          Preview unavailable
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={title || 'Certificate'}
      loading="lazy"
      decoding="async"
      onError={() => setError(true)}
      className="
        block h-full w-full
        object-contain
      "
    />
  )
}

/* ========================================
   CERTIFICATE PREVIEW
======================================== */

export default function CertificatePreview({
  src,
  title,
  className,
}) {
  const isPdf = isPdfFile(src)

  return (
    <div
      className={cn(
        'group/preview relative',
        'flex aspect-[16/10] w-full',
        'items-center justify-center',
        'overflow-hidden',
        'border-b border-border',
        'bg-black/[0.08]',

        className
      )}
    >

      {!src ? (

        /* Missing Certificate */

        <div
          className="
            flex flex-col
            items-center justify-center
            gap-2 text-muted
          "
        >
          <FileText
            size={34}
            strokeWidth={1.4}
            aria-hidden="true"
          />

          <span className="text-xs">
            No certificate uploaded
          </span>
        </div>

      ) : (

        /* Certificate Content */

        <div
          className="
            flex h-full w-full
            items-center justify-center
            motion-safe:transition-transform
            motion-safe:duration-200
            motion-safe:ease-out
            motion-safe:group-hover/preview:scale-[1.015]
          "
        >

          {isPdf ? (

            <PdfPreview
              key={src}
              src={src}
              title={title}
            />

          ) : (

            <ImagePreview
              key={src}
              src={src}
              title={title}
            />

          )}

        </div>

      )}

    </div>
  )
}
