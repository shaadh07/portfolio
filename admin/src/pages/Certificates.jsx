import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  Plus,
  Pencil,
  Trash2,
  Globe,
  EyeOff,
  Award,
  ExternalLink,
  FileText,
  RefreshCw,
  AlertCircle,
  ScanText,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'

import Card, {
  CardContent,
} from '../components/ui/Card'

import Modal from '../components/ui/Modal'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'

import StatCard from '../components/dashboard/StatCard'

import CertificateUpload from '../components/certificates/CertificateUpload'

import {
  getCertificates,
  saveCertificate,
  setCertificatePublished,
  deleteCertificate,
} from '../services/certificateService'

/* ========================================
   DEFAULT FORM
======================================== */

const EMPTY_FORM = {
  title: '',
  issuer: '',
  recipient_name: '',
  issued_date: '',
  expiry_date: '',
  credential_id: '',
  credential_url: '',
  course_duration: '',
  completion_period: '',
  grade: '',
  score: '',
  image_url: '',
  display_order: 0,
}

/* ========================================
   BUILD EDIT FORM
======================================== */

function buildForm(certificate) {
  const data = { ...EMPTY_FORM }

  for (const field of Object.keys(EMPTY_FORM)) {
    data[field] =
      certificate?.[field] ?? EMPTY_FORM[field]
  }

  return data
}

/* ========================================
   CERTIFICATES PAGE
======================================== */

export default function Certificates() {
  const [certificates, setCertificates] =
    useState([])

  const [loading, setLoading] =
    useState(true)

  const [saving, setSaving] =
    useState(false)

  const [extracting, setExtracting] =
    useState(false)

  const [busyId, setBusyId] =
    useState(null)

  const [error, setError] =
    useState('')

  const [formError, setFormError] =
    useState('')

  const [success, setSuccess] =
    useState('')

  const [modalOpen, setModalOpen] =
    useState(false)

  const [editing, setEditing] =
    useState(null)

  const [form, setForm] =
    useState({ ...EMPTY_FORM })

  const [file, setFile] =
    useState(null)

  const [refreshKey, setRefreshKey] =
    useState(0)

  const [partialSave, setPartialSave] =
    useState(false)

  const manualFields = useRef(new Set())

  const detectedFields = useRef({})

  const originalForm = useRef({
    ...EMPTY_FORM,
  })

  /* ========================================
     LOAD CERTIFICATES
  ======================================== */

  useEffect(() => {
    let active = true

    async function loadCertificates() {
      setLoading(true)
      setError('')

      try {
        const data = await getCertificates()

        if (active) {
          setCertificates(data)
        }
      } catch (err) {
        if (active) {
          setError(
            err.message ||
            'Unable to load certificates.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadCertificates()

    return () => {
      active = false
    }
  }, [refreshKey])

  /* ========================================
     REFRESH
  ======================================== */

  function refresh() {
    setRefreshKey(
      (previous) => previous + 1
    )
  }

  /* ========================================
     OPEN CREATE MODAL
  ======================================== */

  function openCreate() {
    const initial = { ...EMPTY_FORM }

    originalForm.current = initial
    manualFields.current = new Set()
    detectedFields.current = {}

    setEditing(null)
    setForm(initial)
    setFile(null)
    setFormError('')
    setSuccess('')
    setExtracting(false)
    setPartialSave(false)
    setModalOpen(true)
  }

  /* ========================================
     OPEN EDIT MODAL
  ======================================== */

  function openEdit(certificate) {
    const initial = buildForm(certificate)

    originalForm.current = initial
    manualFields.current = new Set()
    detectedFields.current = {}

    setEditing(certificate)
    setForm(initial)
    setFile(null)
    setFormError('')
    setSuccess('')
    setExtracting(false)
    setPartialSave(false)
    setModalOpen(true)
  }

  /* ========================================
     CLOSE MODAL
  ======================================== */

  function closeModal() {
    if (saving) return

    setModalOpen(false)
    setEditing(null)
    setFile(null)
    setExtracting(false)
    setFormError('')
    setPartialSave(false)

    manualFields.current = new Set()
    detectedFields.current = {}
  }

  /* ========================================
     UPDATE FORM FIELDS
  ======================================== */

  function updateField(field, value) {
    manualFields.current.add(field)

    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))

    setFormError('')
  }

  function fieldProps(field) {
    return {
      id: field,
      name: field,
      value: form[field],
      disabled: saving || partialSave,
      onChange: (event) =>
        updateField(
          field,
          event.target.value
        ),
    }
  }

  /* ========================================
     FILE SELECTION
  ======================================== */

  function handleFileChange(selectedFile) {
    const previousDetected =
      detectedFields.current

    const manuallyEdited =
      new Set(manualFields.current)

    const initial = originalForm.current

    setForm((previous) => {
      const updated = { ...previous }

      for (const field of Object.keys(
        previousDetected
      )) {
        if (!manuallyEdited.has(field)) {
          updated[field] =
            initial[field] ?? ''
        }
      }

      return updated
    })

    detectedFields.current = {}

    setFile(selectedFile)
    setFormError('')
  }

  /* ========================================
     AUTOMATIC FIELD DETECTION
  ======================================== */

  function handleDetected(values) {
    const accepted = {}

    for (const [field, value] of Object.entries(
      values
    )) {
      if (!Object.hasOwn(EMPTY_FORM, field)) {
        continue
      }

      if (
        field === 'image_url' ||
        field === 'display_order'
      ) {
        continue
      }

      if (manualFields.current.has(field)) {
        continue
      }

      if (!value) continue

      accepted[field] = value
    }

    detectedFields.current = {
      ...detectedFields.current,
      ...accepted,
    }

    setForm((previous) => ({
      ...previous,
      ...accepted,
    }))

    setFormError('')
  }

  /* ========================================
     SAVE CERTIFICATE
  ======================================== */

  async function handleSave(event) {
    event.preventDefault()

    if (saving || extracting || partialSave) {
      return
    }

    if (!file && !form.image_url) {
      setFormError(
        'Please upload a certificate file.'
      )

      return
    }

    if (!form.title.trim()) {
      setFormError(
        'Certificate title is required.'
      )

      return
    }

    if (!form.issuer.trim()) {
      setFormError(
        'Issuing organization is required.'
      )

      return
    }

    setSaving(true)
    setFormError('')
    setSuccess('')

    try {
      await saveCertificate(
        form,
        file,
        editing
      )

      setModalOpen(false)
      setFile(null)

      setSuccess(
        editing
          ? 'Certificate updated successfully.'
          : 'Certificate added successfully.'
      )

      refresh()

    } catch (err) {
      if (err.certificateSaved) {
        setPartialSave(true)
        refresh()
      }

      setFormError(
        err.message ||
        'Unable to save certificate.'
      )

    } finally {
      setSaving(false)
    }
  }

  /* ========================================
     PUBLISH / UNPUBLISH
  ======================================== */

  async function handlePublish(certificate) {
    if (busyId !== null) return

    setBusyId(certificate.id)
    setError('')
    setSuccess('')

    try {
      await setCertificatePublished(
        certificate.id,
        !certificate.is_published
      )

      setSuccess(
        certificate.is_published
          ? 'Certificate unpublished.'
          : 'Certificate published.'
      )

      refresh()

    } catch (err) {
      setError(
        err.message ||
        'Unable to update certificate status.'
      )

    } finally {
      setBusyId(null)
    }
  }

  /* ========================================
     DELETE CERTIFICATE
  ======================================== */

  async function handleDelete(certificate) {
    if (busyId !== null) return

    const confirmed = window.confirm(
      `Permanently delete "${certificate.title}"? This action cannot be undone.`
    )

    if (!confirmed) return

    setBusyId(certificate.id)
    setError('')
    setSuccess('')

    try {
      await deleteCertificate(certificate)

      setSuccess(
        'Certificate deleted successfully.'
      )

      refresh()

    } catch (err) {
      setError(
        err.message ||
        'Unable to delete certificate.'
      )

    } finally {
      setBusyId(null)
    }
  }

  /* ========================================
     STATISTICS
  ======================================== */

  const publishedCount = certificates.filter(
    (certificate) =>
      certificate.is_published
  ).length

  const statistics = [
    {
      title: 'Total certificates',
      value: certificates.length,
      icon: Award,
    },
    {
      title: 'Published',
      value: publishedCount,
      icon: Globe,
    },
    {
      title: 'Drafts',
      value:
        certificates.length - publishedCount,
      icon: FileText,
    },
  ]

  /* ========================================
     PAGE LAYOUT
  ======================================== */

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">

      {/* Page Header */}

      <PageHeader
        title="Certificates"
        className="
          flex-row! items-center!
          justify-between! gap-3!
          flex-wrap
        "
        actions={
          <Button
            size="sm"
            icon={Plus}
            onClick={openCreate}
          >
            Add certificate
          </Button>
        }
      />

      {/* Statistics */}

      <section
        aria-label="Certificate statistics"
        className="
          grid grid-cols-1
          gap-4 sm:grid-cols-3
        "
      >

        {statistics.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            loading={loading}
          />
        ))}

      </section>

      {/* Success Message */}

      {success && (
        <div
          role="status"
          className="
            rounded-control
            border border-success/20
            bg-success-light
            px-4 py-3
            text-xs text-success
          "
        >
          {success}
        </div>
      )}

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="
            flex flex-wrap items-center
            gap-3 rounded-control
            border border-danger/20
            bg-danger-light p-3
            text-xs text-danger
          "
        >

          <AlertCircle
            size={17}
            aria-hidden="true"
          />

          <span className="flex-1">
            {error}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
          >
            Retry
          </Button>

        </div>
      )}

      {/* Listing Header */}

      <div
        className="
          flex items-center
          justify-between gap-3
        "
      >

        <h2 className="text-sm font-semibold">
          All certificates
        </h2>

        <Button
          variant="outline"
          size="sm"
          icon={RefreshCw}
          loading={loading}
          onClick={refresh}
        >
          Refresh
        </Button>

      </div>

      {/* ====================================
          CERTIFICATE LIST
      ==================================== */}

      {loading ? (

        <div className="flex justify-center py-12">
          <Spinner label="Loading certificates..." />
        </div>

      ) : certificates.length === 0 ? (

        !error && (
          <EmptyState
            icon={Award}
            title="No certificates yet"
            actionLabel="Add certificate"
            actionIcon={Plus}
            onAction={openCreate}
          />
        )

      ) : (

        <div
          className="
            grid min-w-0 grid-cols-1
            gap-4 sm:grid-cols-2
            xl:grid-cols-3
          "
        >

          {certificates.map((certificate) => {
            const isPdf =
              /\.pdf(?:[?#]|$)/i.test(
                certificate.image_url || ''
              )

            return (
              <Card
                key={certificate.id}
                className="
                  flex min-w-0 flex-col
                  overflow-hidden
                  transition-colors duration-100
                  hover:border-border-strong
                "
              >

                {/* Certificate Thumbnail */}

                <div
                  className="
                    flex aspect-[16/10]
                    items-center justify-center
                    overflow-hidden
                    border-b border-border
                    bg-black/15
                  "
                >

                  {certificate.image_url &&
                  !isPdf ? (

                    <img
                      src={certificate.image_url}
                      alt={certificate.title}
                      loading="lazy"
                      className="
                        h-full w-full
                        object-contain
                      "
                    />

                  ) : (

                    <div
                      className="
                        flex flex-col
                        items-center gap-3
                      "
                    >

                      <FileText
                        size={40}
                        strokeWidth={1.4}
                        className="text-muted"
                      />

                      <span className="text-xs text-muted">
                        {isPdf
                          ? 'PDF certificate'
                          : 'Preview unavailable'}
                      </span>

                    </div>

                  )}

                </div>

                {/* Certificate Information */}

                <CardContent
                  className="
                    flex flex-1 flex-col
                    gap-4 p-4!
                  "
                >

                  <div className="flex flex-wrap items-center gap-2">

                    <Badge
                      variant={
                        certificate.is_published
                          ? 'success'
                          : 'default'
                      }
                      dot
                    >
                      {certificate.is_published
                        ? 'Published'
                        : 'Draft'}
                    </Badge>

                    <Badge variant="outline">
                      Order: {certificate.display_order}
                    </Badge>

                  </div>

                  <div>

                    <h3
                      className="
                        break-words text-sm
                        font-semibold text-foreground
                      "
                    >
                      {certificate.title}
                    </h3>

                    <p className="mt-1 text-xs text-secondary">
                      {certificate.issuer}
                    </p>

                    {certificate.issued_date && (
                      <p className="mt-1 text-xs text-muted">
                        {certificate.issued_date}
                      </p>
                    )}

                  </div>

                  {/* View Certificate */}

                  {certificate.image_url && (
                    <a
                      href={certificate.image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="
                        inline-flex w-fit
                        items-center gap-1.5
                        text-xs text-info
                        transition-colors duration-100
                        hover:text-foreground
                      "
                    >
                      View certificate

                      <ExternalLink
                        size={13}
                        aria-hidden="true"
                      />

                    </a>
                  )}

                  {/* Certificate Actions */}

                  <div
                    className="
                      mt-auto flex flex-wrap
                      items-center gap-2
                      border-t border-border pt-3
                    "
                  >

                    <Button
                      variant="outline"
                      size="sm"
                      icon={Pencil}
                      disabled={busyId !== null}
                      onClick={() =>
                        openEdit(certificate)
                      }
                    >
                      Edit
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      icon={
                        certificate.is_published
                          ? EyeOff
                          : Globe
                      }
                      disabled={busyId !== null}
                      onClick={() =>
                        handlePublish(certificate)
                      }
                    >
                      {certificate.is_published
                        ? 'Unpublish'
                        : 'Publish'}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      icon={Trash2}
                      disabled={busyId !== null}
                      onClick={() =>
                        handleDelete(certificate)
                      }
                      aria-label="Delete certificate"
                      className="
                        ml-auto text-danger
                        hover:bg-danger-light!
                      "
                    />

                  </div>

                </CardContent>

              </Card>
            )
          })}

        </div>

      )}

      {/* ====================================
          CREATE / EDIT MODAL
      ==================================== */}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={
          editing
            ? 'Edit certificate'
            : 'Add certificate'
        }
        size="lg"
        closeOnBackdrop={!saving && !extracting}
      >

        {modalOpen && (

          <form
            onSubmit={handleSave}
            className="space-y-5"
          >

            {/* Existing Certificate */}

            {editing?.image_url && !file && (

              <a
                href={editing.image_url}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex items-center
                  gap-2 text-xs text-info
                  hover:text-foreground
                "
              >

                <FileText size={15} />

                View current certificate

                <ExternalLink size={13} />

              </a>

            )}

            {/* Automatic Certificate Upload */}

            <CertificateUpload
              file={file}
              onFileChange={handleFileChange}
              onDetected={handleDetected}
              onExtractingChange={setExtracting}
              disabled={saving || partialSave}
            />

            {/* Basic Information */}

            <div className="space-y-4">

              <div
                className="
                  flex items-center gap-2
                  border-b border-border pb-2
                "
              >

                <ScanText
                  size={16}
                  className="text-secondary"
                />

                <h3 className="text-sm font-semibold">
                  Certificate details
                </h3>

              </div>

              <Input
                {...fieldProps('title')}
                label="Certificate title"
                placeholder="Certificate title"
                required
              />

              <Input
                {...fieldProps('issuer')}
                label="Issuing organization"
                placeholder="e.g. IBM, NPTEL"
                required
              />

              <Input
                {...fieldProps('recipient_name')}
                label="Recipient name"
                placeholder="Certificate holder"
              />

              {/* Dates */}

              <div className="grid gap-4 sm:grid-cols-2">

                <Input
                  {...fieldProps('issued_date')}
                  label="Issue date"
                  type="date"
                />

                <Input
                  {...fieldProps('expiry_date')}
                  label="Expiry date"
                  type="date"
                />

              </div>

            </div>

            {/* Credential Information */}

            <div className="space-y-4">

              <h3
                className="
                  border-b border-border pb-2
                  text-sm font-semibold
                "
              >
                Credential information
              </h3>

              <Input
                {...fieldProps('credential_id')}
                label="Credential ID"
                placeholder="Certificate identification number"
              />

              <Input
                {...fieldProps('credential_url')}
                label="Verification URL"
                type="url"
                placeholder="https://example.com/verify"
              />

            </div>

            {/* Additional Information */}

            <div className="space-y-4">

              <h3
                className="
                  border-b border-border pb-2
                  text-sm font-semibold
                "
              >
                Additional information
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">

                <Input
                  {...fieldProps('course_duration')}
                  label="Course duration"
                  placeholder="e.g. 12 weeks"
                />

                <Input
                  {...fieldProps('completion_period')}
                  label="Completion period"
                  placeholder="e.g. Jan-Apr 2025"
                />

                <Input
                  {...fieldProps('grade')}
                  label="Grade"
                  placeholder="e.g. A+"
                />

                <Input
                  {...fieldProps('score')}
                  label="Score"
                  placeholder="e.g. 85%"
                />

              </div>

              <Input
                {...fieldProps('display_order')}
                label="Display order"
                type="number"
                min="0"
                step="1"
                required
              />

            </div>

            {/* Review Notice */}

            {file?.type === 'application/pdf' &&
              !extracting && (

                <p
                  className="
                    text-xs leading-relaxed
                    text-secondary
                  "
                >
                  Review the detected details
                  before saving.
                </p>

              )}

            {/* Form Error */}

            {formError && (

              <div
                role="alert"
                className="
                  flex items-start gap-2
                  rounded-control
                  border border-danger/20
                  bg-danger-light p-3
                  text-xs text-danger
                "
              >

                <AlertCircle
                  size={16}
                  className="shrink-0"
                />

                <span>{formError}</span>

              </div>

            )}

            {/* Form Actions */}

            <div
              className="
                flex flex-wrap
                items-center justify-end
                gap-2 border-t border-border pt-4
              "
            >

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={closeModal}
                disabled={saving}
              >
                {partialSave ? 'Close' : 'Cancel'}
              </Button>

              <Button
                type="submit"
                size="sm"
                loading={saving}
                disabled={
                  saving ||
                  extracting ||
                  partialSave
                }
              >
                {extracting
                  ? 'Analyzing...'
                  : editing
                    ? 'Save changes'
                    : 'Save certificate'}
              </Button>

            </div>

          </form>

        )}

      </Modal>

    </div>
  )
}