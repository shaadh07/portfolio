
import {
  User,
  ShieldCheck,
  Settings as SettingsIcon,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Badge from '../components/ui/Badge'

import Card, {
  CardHeader,
  CardContent,
} from '../components/ui/Card'

import useAuth from '../hooks/useAuth'

export default function Settings() {
  const { user, isAdmin } = useAuth()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your administration account and workspace preferences."
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <User
              size={20}
              className="text-secondary"
              aria-hidden="true"
            />

            <h2 className="font-semibold text-foreground">
              Account information
            </h2>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div>
            <p className="text-xs font-medium text-muted">
              Email address
            </p>

            <p className="mt-1 break-all text-sm font-medium text-foreground">
              {user?.email || 'Unavailable'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-muted">
              Account role
            </p>

            <p className="mt-1 text-sm font-medium text-foreground">
              {isAdmin ? 'Owner / Administrator' : 'Unauthorized'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-muted">
              Authorization status
            </p>

            <div className="mt-2">
              <Badge
                variant={isAdmin ? 'success' : 'danger'}
                dot
              >
                {isAdmin ? 'Authorized' : 'Unauthorized'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <ShieldCheck
              size={20}
              className="text-secondary"
              aria-hidden="true"
            />

            <h2 className="font-semibold text-foreground">
              Security
            </h2>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-sm leading-relaxed text-secondary">
            Portfolio Studio uses Supabase authentication,
            owner authorization and database row-level
            security to restrict administrative access.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <SettingsIcon
              size={20}
              className="text-secondary"
              aria-hidden="true"
            />

            <h2 className="font-semibold text-foreground">
              Workspace preferences
            </h2>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-sm text-muted">
            Additional workspace preferences will be
            available in a future update.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
