
import { useNavigate } from 'react-router-dom'

import {
  ChartNoAxesCombined,
  ArrowRight,
} from 'lucide-react'

import Card, {
  CardHeader,
  CardContent,
} from '../ui/Card'

import EmptyState from '../ui/EmptyState'
import Badge from '../ui/Badge'

import { ROUTES } from '../../constants/routes'

export default function VisitorChart() {
  const navigate = useNavigate()

  return (
    <Card>

      <CardHeader className="flex flex-wrap items-center justify-between gap-3">

        <div>

          <h2 className="text-base font-semibold text-foreground">
            Visitor activity
          </h2>

          <p className="mt-1 text-sm text-muted">
            Portfolio traffic and engagement.
          </p>

        </div>

        <Badge variant="outline">
          Not configured
        </Badge>

      </CardHeader>

      <CardContent>

        <EmptyState
          icon={ChartNoAxesCombined}
          title="Analytics integration pending"
          description="Visitor activity and traffic trends will appear here once portfolio analytics tracking is configured."
          actionLabel="View analytics"
          actionIcon={ArrowRight}
          onAction={() =>
            navigate(ROUTES.ANALYTICS)
          }
        />

      </CardContent>

    </Card>
  )
}
