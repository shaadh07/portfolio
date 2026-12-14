
import { useNavigate } from 'react-router-dom'
import { FolderKanban, Plus } from 'lucide-react'

import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'

import { ROUTES } from '../../constants/routes'

export default function Projects() {
  const navigate = useNavigate()

  function handleCreate() {
    navigate(ROUTES.PROJECT_CREATE)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Create, organize and publish your portfolio projects."
        actions={
          <Button icon={Plus} onClick={handleCreate}>
            Add project
          </Button>
        }
      />

      <Card>
        <EmptyState
          icon={FolderKanban}
          title="Project management"
          description="Your portfolio projects will appear here once database integration is completed."
          actionLabel="Create project"
          actionIcon={Plus}
          onAction={handleCreate}
        />
      </Card>
    </div>
  )
}
