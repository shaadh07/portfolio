
import { Award, Upload } from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'

export default function Certificates() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Certificates"
        description="Manage your professional certifications and achievements."
        actions={
          <Button icon={Upload} disabled>
            Upload certificate
          </Button>
        }
      />

      <Card>
        <EmptyState
          icon={Award}
          title="Certificate management"
          description="Certificate uploads, editing and publishing will be available in the certificate management phase."
        />
      </Card>
    </div>
  )
}
