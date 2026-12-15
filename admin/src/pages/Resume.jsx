
import { useEffect, useState } from 'react'

import {
  FileText,
  Upload,
  ExternalLink,
  Download,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Card, {
  CardContent,
  CardHeader,
} from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'

import {
  getResume,
  uploadResume,
} from '../services/resumeService'

import { formatDate } from '../utils/formatters'

export default function Resume() {
  const [resume, setResume] = useState(null)
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const data = await getResume()

        if (active) setResume(data)
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    load()

    return () => {
      active = false
    }
  }, [])

  async function handleUpload(event) {
    event.preventDefault()

    if (!file || uploading) return

    setUploading(true)
    setError('')
    setSuccess('')

    try {
      const data = await uploadResume(file)

      setResume(data)
      setFile(null)
      setSuccess('Resume updated successfully.')

      event.target.reset()
    } catch (err) {
      setError(err.message || 'Unable to upload resume.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume"
        description="Manage the resume displayed on your portfolio."
      />

      {success && (
        <p
          role="status"
          className="rounded-panel bg-success-light p-4 text-sm text-success"
        >
          {success}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-panel bg-danger-light p-4 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <h2 className="font-semibold">Current resume</h2>
        </CardHeader>

        <CardContent>
          {loading ? (
            <Spinner label="Loading resume..." />
          ) : resume ? (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="rounded-panel border border-white/60 bg-white/40 p-4">
                  <FileText size={32} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-all font-medium">
                    {resume.file_name}
                  </p>

                  <p className="text-sm text-muted">
                    Updated {formatDate(resume.updated_at)}
                  </p>
                </div>

                <Badge variant="success" dot>
                  Active
                </Badge>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={resume.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-control border border-border px-4 py-2 text-sm"
                >
                  <ExternalLink size={16} />
                  View resume
                </a>

                <a
                  href={`${resume.file_url}?download=Resume.pdf`}
                  className="inline-flex items-center gap-2 rounded-control border border-border px-4 py-2 text-sm"
                >
                  <Download size={16} />
                  Download
                </a>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted">
              No resume uploaded yet.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-semibold">
            {resume ? 'Replace resume' : 'Upload resume'}
          </h2>

          <p className="mt-1 text-sm text-muted">
            Upload your latest resume in PDF format.
          </p>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleUpload}
            className="space-y-5"
          >
            <label
              htmlFor="resume-file"
              className="flex cursor-pointer flex-col items-center gap-3 rounded-panel border-2 border-dashed border-border bg-white/25 p-10 text-center transition-colors duration-300 hover:border-primary/40 hover:bg-white/60"
            >
              <Upload size={32} className="text-muted" />

              <span className="break-all font-medium">
                {file ? file.name : 'Choose resume PDF'}
              </span>

              <span className="text-sm text-muted">
                PDF only · Maximum 5 MB
              </span>
            </label>

            <input
              id="resume-file"
              type="file"
              accept="application/pdf"
              disabled={uploading}
              className="sr-only"
              onChange={event =>
                setFile(event.target.files?.[0] ?? null)
              }
            />

            <Button
              type="submit"
              icon={Upload}
              loading={uploading}
              disabled={!file || loading}
            >
              {resume ? 'Replace resume' : 'Upload resume'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
