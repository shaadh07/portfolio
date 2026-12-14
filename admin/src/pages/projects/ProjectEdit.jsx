
import {
  useNavigate,
  useParams,
} from 'react-router-dom'

import { ArrowLeft, Pencil } from 'lucide-react'

import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'

import { ROUTES } from '../../constants/routes'

export default function ProjectEdit() {
  const navigate = useNavigate()
  const { id } = useParams()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit project"
        description="Update your existing portfolio project."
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
          icon={Pencil}
          title="Project editor"
          description={`Project ID: ${id}. Database integration will be implemented in the project management phase.`}
        />
      </Card>
    </div>
  )
}
