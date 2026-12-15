
import { Link } from 'react-router-dom'

import {
  Plus,
  Award,
  FileText,
  ChartNoAxesCombined,
  ArrowUpRight,
} from 'lucide-react'

import Card, {
  CardHeader,
  CardContent,
} from '../ui/Card'

import { ROUTES } from '../../constants/routes'

const actions = [
  {
    title: 'Add project',
    description: 'Create a portfolio project',
    icon: Plus,
    path: ROUTES.PROJECT_CREATE,
  },
  {
    title: 'Certificates',
    description: 'Manage your achievements',
    icon: Award,
    path: ROUTES.CERTIFICATES,
  },
  {
    title: 'Update resume',
    description: 'Manage your latest resume',
    icon: FileText,
    path: ROUTES.RESUME,
  },
  {
    title: 'View analytics',
    description: 'Monitor portfolio performance',
    icon: ChartNoAxesCombined,
    path: ROUTES.ANALYTICS,
  },
]

export default function QuickActions() {
  return (
    <Card>

      <CardHeader>
        <h2 className="text-base font-semibold text-foreground">
          Quick actions
        </h2>

        <p className="mt-1 text-sm text-muted">
          Access frequently used management tools.
        </p>
      </CardHeader>

      <CardContent>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          {actions.map((action) => {
            const Icon = action.icon

            return (
              <Link
                key={action.path}
                to={action.path}
                className="
                  group flex flex-col gap-3
                  rounded-panel border border-white/60
                  bg-white/25 p-4
                  transition-all duration-300
                  hover:border-white/90
                  hover:bg-white/60
                  hover:shadow-panel
                "
              >

                <div className="flex items-center justify-between">

                  <div className="flex h-10 w-10 items-center justify-center rounded-control border border-white/60 bg-white/40 text-secondary">

                    <Icon
                      size={20}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />

                  </div>

                  <ArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="text-muted transition-colors group-hover:text-foreground"
                  />

                </div>

                <div>

                  <h3 className="text-sm font-medium text-foreground">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {action.description}
                  </p>

                </div>

              </Link>
            )
          })}

        </div>

      </CardContent>

    </Card>
  )
}
