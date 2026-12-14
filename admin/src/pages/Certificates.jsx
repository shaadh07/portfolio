
import { useEffect, useState } from 'react'

import {
  Plus,
  Pencil,
  Trash2,
  Globe,
  EyeOff,
  Award,
  Upload,
  ExternalLink,
  FileText,
  RefreshCw,
  AlertCircle,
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

import {
  getCertificates,
  saveCertificate,
  setCertificatePublished,
  deleteCertificate,
  validateCertificateFile,
} from '../services/certificateService'

const EMPTY_FORM = {
  title: '',
  issuer: '',
  issued_date: '',
  image_url: '',
  credential_url: '',
  display_order: 0,
}

export default function Certificates() {
  const [certificates, setCertificates] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [file, setFile] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setError('')

      try {
        const data = await getCertificates()

        if (active) setCertificates(data)
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load certificates.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    load()

    return () => {
      active = false
    }
  }, [refreshKey])

  function refresh() {
    setRefreshKey(previous => previous + 1)
  }

  function openCreate() {
    setEditing(null)
    setForm({ ...EMPTY_FORM })
    setFile(null)
    setFormError('')
    setModalOpen(true)
  }

  function openEdit(certificate) {
    setEditing(certificate)

    setForm({
      title: certificate.title ?? '',
      issuer: certificate.issuer ?? '',
      issued_date: certificate.issued_date ?? '',
      image_url: certificate.image_url ?? '',
      credential_url: certificate.credential_url ?? '',
      display_order: certificate.display_order ?? 0,
    })

    setFile(null)
    setFormError('')
    setModalOpen(true)
  }

  function closeModal() {
    if (saving) return

    setModalOpen(false)
    setFile(null)
    setFormError('')
  }

  function updateField(field, value) {
    setForm(previous => ({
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
      disabled: saving,
      onChange: event =>
        updateField(field, event.target.value),
    }
  }

  function handleFile(event) {
    const selected = event.target.files?.[0]

    if (!selected) return

    try {
      validateCertificateFile(selected)
      setFile(selected)
      setFormError('')
    } catch (err) {
      setFile(null)
      setFormError(err.message)
      event.target.value = ''
    }
  }

  async function handleSave(event) {
    event.preventDefault()

    if (saving) return

    setSaving(true)
    setFormError('')
    setSuccess('')

    try {
      await saveCertificate(form, file, editing)

      setModalOpen(false)

      setSuccess(
        editing
          ? 'Certificate updated successfully.'
          : 'Certificate added successfully.'
      )

      refresh()
    } catch (err) {
      setFormError(err.message || 'Unable to save certificate.')
    } finally {
      setSaving(false)
    }
  }

  async function handlePublish(certificate) {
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
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(certificate) {
    if (
      !window.confirm(
        `Permanently delete "${certificate.title}"?`
      )
    ) return

    setBusyId(certificate.id)
    setError('')
    setSuccess('')

    try {
      await deleteCertificate(certificate)

      setSuccess('Certificate deleted successfully.')

      refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const publishedCount = certificates.filter(
    certificate => certificate.is_published
  ).length

  const statistics = [
    {
      label: 'Total certificates',
      value: certificates.length,
    },
    {
      label: 'Published',
      value: publishedCount,
    },
    {
      label: 'Drafts',
      value: certificates.length - publishedCount,
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Certificates"
        description="Manage your certifications and credentials."
        actions={
          <Button
            icon={Plus}
            onClick={openCreate}
          >
            Add certificate
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {statistics.map(stat => (
          <Card key={stat.label}>
            <CardContent>
              <p className="text-sm text-muted">
                {stat.label}
              </p>

              <p className="mt-2 text-3xl font-semibold">
                {loading ? '—' : stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {success && (
        <div
          role="status"
          className="
            rounded-panel border border-success/20
            bg-success-light p-4 text-sm text-success
          "
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="
            flex items-center gap-3 rounded-panel
            border border-danger/20 bg-danger-light
            p-4 text-sm text-danger
          "
        >
          <AlertCircle size={18} />
          <span className="flex-1">{error}</span>

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
          >
            Retry
          </Button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="font-semibold">
          All certificates
        </h2>

        <Button
          variant="outline"
          size="sm"
          icon={RefreshCw}
          disabled={loading}
          onClick={refresh}
        >
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner label="Loading certificates..." />
        </div>
      ) : certificates.length === 0 ? (
        !error && (
          <EmptyState
            icon={Award}
            title="No certificates yet"
            description="Upload your first certificate."
            actionLabel="Add certificate"
            actionIcon={Plus}
            onAction={openCreate}
          />
        )
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {certificates.map(certificate => {
            const isPdf = certificate.image_url
              ?.toLowerCase()
              .endsWith('.pdf')

            const busy = busyId === certificate.id

            return (
              <Card
                key={certificate.id}
                className="overflow-hidden"
              >
                <div className="flex aspect-[4/3] items-center justify-center bg-surface-muted">
                  {certificate.image_url && !isPdf ? (
                    <img
                      src={certificate.image_url}
                      alt={certificate.title}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <FileText
                      size={48}
                      className="text-muted"
                    />
                  )}
                </div>

                <CardContent className="space-y-4">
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
                    <h3 className="font-semibold">
                      {certificate.title}
                    </h3>

                    <p className="text-sm text-muted">
                      {certificate.issuer}
                    </p>

                    {certificate.issued_date && (
                      <p className="mt-1 text-xs text-muted">
                        {certificate.issued_date}
                      </p>
                    )}
                  </div>

                  {certificate.image_url && (
                    <a
                      href={certificate.image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-info"
                    >
                      View certificate
                      <ExternalLink size={14} />
                    </a>
                  )}

                  <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={Pencil}
                      disabled={busyId !== null}
                      onClick={() => openEdit(certificate)}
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
                      onClick={() => handlePublish(certificate)}
                    >
                      {certificate.is_published
                        ? 'Unpublish'
                        : 'Publish'}
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      icon={Trash2}
                      loading={busy}
                      disabled={busyId !== null}
                      onClick={() => handleDelete(certificate)}
                      aria-label="Delete certificate"
                    />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={
          editing
            ? 'Edit certificate'
            : 'Add certificate'
        }
        description="Manage certificate information and upload."
        size="lg"
        closeOnBackdrop={!saving}
      >
        <form
          onSubmit={handleSave}
          className="space-y-5"
        >
          <Input
            {...fieldProps('title')}
            label="Certificate title"
            placeholder="Enter certificate title"
            required
          />

          <Input
            {...fieldProps('issuer')}
            label="Issuing organization"
            placeholder="e.g. IBM"
            required
          />

          <Input
            {...fieldProps('issued_date')}
            label="Issue date"
            type="date"
          />

          <div className="space-y-2">
            <label
              htmlFor="certificate-file"
              className="text-sm font-medium"
            >
              Certificate file
            </label>

            <label
              htmlFor="certificate-file"
              className="
                flex cursor-pointer flex-col items-center
                gap-2 rounded-panel border-2 border-dashed
                border-border p-6 text-center
                hover:bg-surface-muted
              "
            >
              <Upload
                size={26}
                className="text-muted"
              />

              <span className="break-all text-sm font-medium">
                {file
                  ? file.name
                  : editing
                    ? 'Replace certificate file'
                    : 'Choose certificate file'}
              </span>

              <span className="text-xs text-muted">
                JPG, PNG, WebP or PDF · Max 5 MB
              </span>
            </label>

            <input
              id="certificate-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              disabled={saving}
              onChange={handleFile}
              className="sr-only"
            />

            {editing?.image_url && !file && (
              <a
                href={editing.image_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-info"
              >
                View current certificate
              </a>
            )}
          </div>

          <Input
            {...fieldProps('credential_url')}
            label="Credential verification URL"
            type="url"
            placeholder="https://..."
          />

          <Input
            {...fieldProps('display_order')}
            label="Display order"
            type="number"
            min={0}
            max={2147483647}
            step={1}
            required
          />

          {formError && (
            <p
              role="alert"
              className="
                rounded-control bg-danger-light
                p-3 text-sm text-danger
              "
            >
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <Button
              variant="outline"
              disabled={saving}
              onClick={closeModal}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              loading={saving}
            >
              {editing
                ? 'Save changes'
                : 'Add certificate'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
