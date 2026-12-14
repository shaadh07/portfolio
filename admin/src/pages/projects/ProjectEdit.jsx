
import { useState } from 'react'

import {
  useParams,
  useNavigate,
  useLocation,
} from 'react-router-dom'

import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  FolderOpen,
  RefreshCw,
} from 'lucide-react'

import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import EmptyState from '../../components/ui/EmptyState'
import Badge from '../../components/ui/Badge'

import ProjectForm from '../../components/projects/form/ProjectForm'

import useProject from '../../hooks/useProject'

import { updateProject } from '../../services/projectService'
import { DEFAULT_PROJECT_VALUES } from '../../constants/project'
import { ROUTES } from '../../constants/routes'

/* Normalize database values for controlled inputs */

function getInitialValues(project) {
  const values = { ...DEFAULT_PROJECT_VALUES }

  for (const field of Object.keys(values)) {
    if (project[field] !== undefined) {
      values[field] =
        project[field] ?? DEFAULT_PROJECT_VALUES[field]
    }
  }

  values.features = project.project_features ?? []
  values.technologies = project.project_technologies ?? []
  values.images = project.project_images ?? []

  return values
}

/* Project editing page */

export default function ProjectEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const {
    project,
    loading,
    error,
    refresh,
  } = useProject(id)

  const [successMessage, setSuccessMessage] = useState(
    location.state?.message ?? ''
  )

  const [projectTitle, setProjectTitle] = useState(null)

  function handleCancel() {
    navigate(ROUTES.PROJECTS)
  }

  async function handleUpdateProject(values) {
    setSuccessMessage('')

    const updatedProject = await updateProject(id, values)

    setProjectTitle(updatedProject.title)

    setSuccessMessage('Project updated successfully.')
  }

  /* Loading state */

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner
          size="lg"
          label="Loading project..."
        />
      </div>
    )
  }

  /* Error state */

  if (error) {
    return (
      <EmptyState
        icon={AlertCircle}
        title="Unable to load project"
        description={error}
        actionLabel="Try again"
        actionIcon={RefreshCw}
        onAction={refresh}
      />
    )
  }

  /* Project not found */

  if (!project) {
    return (
      <EmptyState
        icon={FolderOpen}
        title="Project not found"
        description="This project may have been deleted or does not exist."
        actionLabel="Back to projects"
        actionIcon={ArrowLeft}
        onAction={handleCancel}
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Edit ${projectTitle ?? project.title}`}
        description="Manage your project information and portfolio content."
        actions={
          <Badge
            variant={
              project.is_published
                ? 'success'
                : 'default'
            }
            dot
          >
            {project.is_published
              ? 'Published'
              : 'Draft'}
          </Badge>
        }
      />

      {successMessage && (
        <div
          role="status"
          className="
            flex items-center justify-between
            gap-3 rounded-panel
            border border-success/20
            bg-success-light p-4
          "
        >
          <div className="flex items-center gap-3">
            <CheckCircle2
              size={20}
              className="shrink-0 text-success"
              aria-hidden="true"
            />

            <p className="text-sm font-medium text-success">
              {successMessage}
            </p>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSuccessMessage('')}
          >
            Dismiss
          </Button>
        </div>
      )}

      <ProjectForm
        key={project.id}
        mode="edit"
        projectId={project.id}
        initialValues={getInitialValues(project)}
        onSubmit={handleUpdateProject}
        onCancel={handleCancel}
      />
    </div>
  )
}
