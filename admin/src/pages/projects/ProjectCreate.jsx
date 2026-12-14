
import {
  useNavigate,
  generatePath,
} from 'react-router-dom'

import PageHeader from '../../components/ui/PageHeader'
import ProjectForm from '../../components/projects/form/ProjectForm'

import { createProject } from '../../services/projectService'
import { ROUTES } from '../../constants/routes'

export default function ProjectCreate() {
  const navigate = useNavigate()

  async function handleCreateProject(values) {
    const project = await createProject(values)

    navigate(
      generatePath(ROUTES.PROJECT_EDIT, {
        id: project.id,
      }),
      {
        replace: true,
        state: {
          message: 'Project created successfully.',
        },
      }
    )
  }

  function handleCancel() {
    navigate(ROUTES.PROJECTS)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="New project"
        description="Create a new project for your portfolio."
      />

      <ProjectForm
        mode="create"
        onSubmit={handleCreateProject}
        onCancel={handleCancel}
      />
    </div>
  )
}
