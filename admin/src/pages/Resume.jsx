
import { FileText, Upload } from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'

export default function Resume() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume"
        description="Upload and manage your professional resume."
        actions={
          <Button icon={Upload} disabled>
            Upload resume
          </Button>
        }
      />

      <Card>
        <EmptyState
          icon={FileText}
          title="Resume management"
          description="Resume uploads, previews and active version management will be available in an upcoming phase."
        />
      </Card>
    </div>
  )
}
