
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FolderPlus } from 'lucide-react'

import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'

import { ROUTES } from '../../constants/routes'

export default function ProjectCreate() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <PageHeader
        title="New project"
        description="Create a new project for your portfolio."
        actions={
          <Button
            variant="outline"
            icon={ArrowLeft}
            onClick={() => navigate(ROUTES.PROJECTS)}
          >
            Back to projects
          </Button>
        }
      />

      <Card>
        <EmptyState
          icon={FolderPlus}
          title="Project creation form"
          description="The project editor will be implemented during the project management phase."
        />
      </Card>
    </div>
  )
}
