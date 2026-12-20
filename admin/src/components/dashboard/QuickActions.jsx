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

/* Quick Actions */

const actions = [
  {
    title: 'Add project',
    icon: Plus,
    path: ROUTES.PROJECT_CREATE,
  },
  {
    title: 'Certificates',
    icon: Award,
    path: ROUTES.CERTIFICATES,
  },
  {
    title: 'Update resume',
    icon: FileText,
    path: ROUTES.RESUME,
  },
  {
    title: 'View analytics',
    icon: ChartNoAxesCombined,
    path: ROUTES.ANALYTICS,
  },
]

export default function QuickActions() {
  return (
    <Card className="flex h-full flex-col">

      {/* Card Header */}

      <CardHeader>

        <h2 className="text-sm font-bold text-foreground">
          Quick actions
        </h2>

      </CardHeader>

      {/* Action List */}

      <CardContent className="flex-1">

        <div className="grid grid-cols-1 gap-2">

          {actions.map((action) => {
            const Icon = action.icon

            return (
              <Link
                key={action.path}
                to={action.path}
                className="
                  group flex items-center gap-3
                  rounded-control
                  border border-white/[0.07]
                  bg-white/[0.035]
                  px-3 py-3
                  transition-all duration-200
                  hover:border-white/15
                  hover:bg-white/[0.09]
                "
              >

                {/* Action Icon */}

                <div
                  className="
                    flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-control
                    bg-white/[0.06]
                    text-secondary
                    transition-colors duration-200
                    group-hover:text-foreground
                  "
                >

                  <Icon
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                </div>

                {/* Action Title */}

                <span
                  className="
                    min-w-0 flex-1
                    text-xs font-semibold
                    text-secondary
                    transition-colors
                    group-hover:text-foreground
                  "
                >
                  {action.title}
                </span>

                {/* Arrow */}

                <ArrowUpRight
                  size={14}
                  strokeWidth={1.7}
                  aria-hidden="true"
                  className="
                    shrink-0 text-muted
                    transition-all duration-200
                    group-hover:-translate-y-0.5
                    group-hover:translate-x-0.5
                    group-hover:text-foreground
                  "
                />

              </Link>
            )
          })}

        </div>

      </CardContent>

    </Card>
  )
}