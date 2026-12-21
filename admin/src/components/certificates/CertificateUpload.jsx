import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  Upload,
  FileText,
  ScanText,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  LoaderCircle,
  X,
  ImageIcon,
} from 'lucide-react'

import { cn } from '../../utils/cn'

import {
  validateCertificateFile,
} from '../../services/certificateService'

/* ========================================
   FILE SIZE FORMATTER
======================================== */

function formatFileSize(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(
    bytes / (1024 * 1024)
  ).toFixed(2)} MB`
}

/* ========================================
   CERTIFICATE UPLOAD
======================================== */

export default function CertificateUpload({
  file = null,
  onFileChange,
  onDetected,
  onExtractingChange,
  disabled = false,
}) {
  const inputRef = useRef(null)

  const requestRef = useRef(0)

  const [dragging, setDragging] =
    useState(false)

  const [extracting, setExtracting] =
    useState(false)

  const [progress, setProgress] =
    useState(0)

  const [message, setMessage] =
    useState('')

  const [error, setError] =
    useState('')

  const [warnings, setWarnings] =
    useState([])

  const [preview, setPreview] =
    useState('')

  const [detectedCount, setDetectedCount] =
    useState(0)

  const [completed, setCompleted] =
    useState(false)

  const isPdf =
    file?.type === 'application/pdf'

  /* ========================================
     CLEANUP
  ======================================== */

  useEffect(() => {
    return () => {
      requestRef.current += 1
    }
  }, [])

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview)
      }
    }
  }, [preview])

  /* ========================================
     RESET EXTRACTION
  ======================================== */

  function resetExtraction() {
    requestRef.current += 1

    setExtracting(false)
    setProgress(0)
    setMessage('')
    setError('')
    setWarnings([])
    setPreview('')
    setDetectedCount(0)
    setCompleted(false)

    onExtractingChange?.(false)
  }

  /* ========================================
     AUTOMATIC PDF EXTRACTION
  ======================================== */

  async function analyzeCertificate(
    selectedFile
  ) {
    const requestId = ++requestRef.current

    setExtracting(true)
    setProgress(5)
    setMessage('Opening certificate...')
    setError('')
    setWarnings([])
    setCompleted(false)
    setDetectedCount(0)

    onExtractingChange?.(true)

    try {
      const {
        extractCertificate,
      } = await import(
        '../../utils/certificateExtractor'
      )

      if (requestId !== requestRef.current) {
        return
      }

      const result = await extractCertificate(
        selectedFile,
        (status) => {
          if (
            requestId !== requestRef.current
          ) {
            return
          }

          setProgress(
            Math.min(
              100,
              Math.max(0, status.progress || 0)
            )
          )

          setMessage(
            status.message ||
            'Analyzing certificate...'
          )
        }
      )

      if (requestId !== requestRef.current) {
        return
      }

      /* Generate PDF Preview */

      if (result.previewBlob) {
        setPreview(
          URL.createObjectURL(
            result.previewBlob
          )
        )
      }

      /* Return Detected Details */

      const detectedFields =
        Object.fromEntries(
          Object.entries(result.fields)
            .filter(([, value]) =>
              Boolean(value)
            )
        )

      onDetected?.(detectedFields)

      setDetectedCount(
        result.detectedCount || 0
      )

      setWarnings(result.warnings || [])

      setProgress(100)

      setMessage(
        'Certificate analysis completed.'
      )

      setCompleted(true)

    } catch (err) {
      if (requestId !== requestRef.current) {
        return
      }

      console.error(
        'Certificate extraction failed:',
        err
      )

      setError(
        err.name === 'PasswordException'
          ? 'This PDF is password protected.'
          : 'Unable to extract certificate details. You can retry or enter them manually.'
      )

    } finally {
      if (requestId === requestRef.current) {
        setExtracting(false)
        onExtractingChange?.(false)
      }
    }
  }

  /* ========================================
     FILE SELECTION
  ======================================== */

  function handleFile(selectedFile) {
    if (
      !selectedFile ||
      disabled ||
      extracting
    ) {
      return
    }

    try {
      validateCertificateFile(selectedFile)
    } catch (err) {
      setError(
        err.message ||
        'Invalid certificate file.'
      )

      return
    }

    resetExtraction()

    onFileChange?.(selectedFile)

    if (
      selectedFile.type === 'application/pdf'
    ) {
      analyzeCertificate(selectedFile)
      return
    }

    /* Normal Image Preview */

    setPreview(
      URL.createObjectURL(selectedFile)
    )
  }

  function handleInputChange(event) {
    const selectedFile =
      event.target.files?.[0]

    handleFile(selectedFile)

    event.target.value = ''
  }

  /* ========================================
     DRAG AND DROP
  ======================================== */

  function handleDragOver(event) {
    event.preventDefault()

    if (disabled || extracting) return

    setDragging(true)
  }

  function handleDragLeave(event) {
    event.preventDefault()

    if (
      event.currentTarget.contains(
        event.relatedTarget
      )
    ) {
      return
    }

    setDragging(false)
  }

  function handleDrop(event) {
    event.preventDefault()

    setDragging(false)

    if (disabled || extracting) return

    const selectedFile =
      event.dataTransfer.files?.[0]

    handleFile(selectedFile)
  }

  /* ========================================
     REMOVE FILE
  ======================================== */

  function handleRemove() {
    if (disabled) return

    resetExtraction()

    onFileChange?.(null)

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  /* ========================================
     UPLOAD INTERFACE
  ======================================== */

  return (
    <div className="space-y-3">

      {/* Upload Label */}

      <div className="flex items-center justify-between">

        <span
          className="
            text-xs font-semibold
            text-secondary
          "
        >
          Certificate file
        </span>

        <span className="text-[11px] text-muted">
          Maximum 5 MB
        </span>

      </div>

      {/* Hidden File Input */}

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp"
        onChange={handleInputChange}
        disabled={disabled || extracting}
        className="hidden"
        aria-label="Upload certificate"
      />

      {/* ====================================
          DROP ZONE
      ==================================== */}

      {!file && (

        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            inputRef.current?.click()
          }
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'flex min-h-[145px] w-full',
            'flex-col items-center justify-center',
            'gap-2 rounded-panel',
            'border border-dashed',
            'px-4 py-5 text-center',
            'transition-colors duration-100',
            'disabled:opacity-50',

            dragging
              ? 'border-info bg-info-light'
              : `
                border-border-strong
                bg-black/[0.08]
                hover:border-info/60
                hover:bg-white/[0.04]
              `
          )}
        >

          <div
            className="
              flex h-10 w-10
              items-center justify-center
              rounded-control
              bg-white/[0.06]
            "
          >

            <Upload
              size={20}
              strokeWidth={1.7}
              className="text-secondary"
              aria-hidden="true"
            />

          </div>

          <span
            className="
              text-sm font-semibold
              text-foreground
            "
          >
            {dragging
              ? 'Drop certificate here'
              : 'Upload certificate'}
          </span>

          <span className="text-xs text-muted">
            Drag and drop or click to browse
          </span>

          <span className="text-[11px] text-muted">
            PDF, JPG, PNG, WEBP
          </span>

        </button>

      )}

      {/* ====================================
          SELECTED FILE
      ==================================== */}

      {file && (

        <div
          className="
            flex min-w-0 items-center
            gap-3 rounded-control
            border border-border
            bg-white/[0.035]
            p-3
          "
        >

          <div
            className={cn(
              'flex h-10 w-10 shrink-0',
              'items-center justify-center',
              'rounded-control',

              isPdf
                ? 'bg-danger-light text-danger'
                : 'bg-info-light text-info'
            )}
          >

            {isPdf ? (

              <FileText
                size={20}
                strokeWidth={1.7}
                aria-hidden="true"
              />

            ) : (

              <ImageIcon
                size={20}
                strokeWidth={1.7}
                aria-hidden="true"
              />

            )}

          </div>

          <div className="min-w-0 flex-1">

            <p
              title={file.name}
              className="
                truncate text-xs
                font-semibold text-foreground
              "
            >
              {file.name}
            </p>

            <p className="mt-1 text-[11px] text-muted">
              {formatFileSize(file.size)}
            </p>

          </div>

          {/* Remove File */}

          <button
            type="button"
            disabled={disabled}
            onClick={handleRemove}
            title="Remove file"
            aria-label="Remove certificate file"
            className="
              flex h-7 w-7 shrink-0
              items-center justify-center
              rounded-control
              text-muted
              transition-colors duration-100
              hover:bg-danger-light
              hover:text-danger
              disabled:opacity-50
            "
          >

            <X
              size={16}
              aria-hidden="true"
            />

          </button>

        </div>

      )}

      {/* ====================================
          EXTRACTION PROGRESS
      ==================================== */}

      {extracting && (

        <div
          role="status"
          className="
            space-y-3 rounded-control
            border border-info/20
            bg-info-light p-3
          "
        >

          <div className="flex items-center gap-2">

            <LoaderCircle
              size={16}
              className="animate-spin text-info"
              aria-hidden="true"
            />

            <span
              className="
                min-w-0 flex-1
                text-xs font-medium
                text-info
              "
            >
              {message}
            </span>

            <span
              className="
                text-xs text-info
                tabular-nums
              "
            >
              {progress}%
            </span>

          </div>

          {/* Progress Bar */}

          <div
            role="progressbar"
            aria-label="Certificate extraction"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="
              h-1.5 overflow-hidden
              rounded-full bg-white/10
            "
          >

            <div
              className="
                h-full rounded-full
                bg-info
                transition-[width]
                duration-150
              "
              style={{
                width: `${progress}%`,
              }}
            />

          </div>

        </div>

      )}

      {/* ====================================
          EXTRACTION SUCCESS
      ==================================== */}

      {completed &&
        !extracting &&
        detectedCount > 0 && (

          <div
            role="status"
            className="
              flex items-center gap-2
              rounded-control
              border border-success/20
              bg-success-light
              px-3 py-2.5
            "
          >

            <CheckCircle2
              size={16}
              className="shrink-0 text-success"
              aria-hidden="true"
            />

            <span
              className="
                flex-1 text-xs
                font-medium text-success
              "
            >
              {detectedCount}{' '}
              {detectedCount === 1
                ? 'field'
                : 'fields'} detected
            </span>

            <ScanText
              size={16}
              className="text-success"
              aria-hidden="true"
            />

          </div>

        )}

      {/* ====================================
          EXTRACTION WARNINGS
      ==================================== */}

      {!extracting &&
        warnings.map((warning, index) => (

          <div
            key={index}
            className="
              flex items-start gap-2
              rounded-control
              border border-warning/20
              bg-warning-light p-3
            "
          >

            <AlertCircle
              size={15}
              className="mt-0.5 shrink-0 text-warning"
              aria-hidden="true"
            />

            <p className="text-xs text-warning">
              {warning}
            </p>

          </div>

        ))}

      {/* ====================================
          ERROR MESSAGE
      ==================================== */}

      {error && (

        <div
          role="alert"
          className="
            flex items-start gap-2
            rounded-control
            border border-danger/20
            bg-danger-light p-3
          "
        >

          <AlertCircle
            size={16}
            className="mt-0.5 shrink-0 text-danger"
            aria-hidden="true"
          />

          <p className="flex-1 text-xs text-danger">
            {error}
          </p>

        </div>

      )}

      {/* Retry Extraction */}

      {file &&
        isPdf &&
        !extracting &&
        (error || warnings.length > 0) && (

          <button
            type="button"
            disabled={disabled}
            onClick={() =>
              analyzeCertificate(file)
            }
            className="
              inline-flex items-center gap-2
              rounded-control
              border border-border
              bg-white/[0.035]
              px-3 py-2
              text-xs text-secondary
              transition-colors duration-100
              hover:bg-white/[0.08]
              hover:text-foreground
            "
          >

            <RefreshCw
              size={14}
              aria-hidden="true"
            />

            Retry detection

          </button>

        )}

      {/* ====================================
          CERTIFICATE PREVIEW
      ==================================== */}

      {preview && !extracting && (

        <div
          className="
            overflow-hidden rounded-panel
            border border-border
            bg-black/15
          "
        >

          <div
            className="
              flex items-center gap-2
              border-b border-border
              px-3 py-2
            "
          >

            <ImageIcon
              size={14}
              className="text-muted"
              aria-hidden="true"
            />

            <span
              className="
                text-xs font-medium
                text-secondary
              "
            >
              Certificate preview
            </span>

          </div>

          <div className="p-3">

            <img
              src={preview}
              alt="Selected certificate preview"
              draggable={false}
              className="
                mx-auto max-h-[240px]
                w-full rounded-control
                object-contain
              "
            />

          </div>

        </div>

      )}

    </div>
  )
}