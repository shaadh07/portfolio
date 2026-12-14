
import { ChartNoAxesCombined } from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'

export default function Analytics() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Monitor visitor activity, engagement and portfolio performance."
      />

      <Card>
        <EmptyState
          icon={ChartNoAxesCombined}
          title="Analytics integration pending"
          description="Visitor statistics and engagement reports will appear here once analytics tracking is configured."
        />
      </Card>
    </div>
  )
}
