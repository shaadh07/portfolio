
import { useState } from 'react'
import { NavLink } from 'react-router-dom'

import {
  Layers,
  LogOut,
  User,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import { navigation } from '../../config/navigation'
import { ROUTES } from '../../constants/routes'
import { cn } from '../../utils/cn'
import useAuth from '../../hooks/useAuth'

export default function Sidebar({
  className,
  onNavigate,
}) {
  const { user, logout } = useAuth()

  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    if (signingOut) return

    setSigningOut(true)
    setError('')

    try {
      await logout()
    } catch {
      setError('Unable to sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <aside
      className={cn(
        'flex h-full w-sidebar shrink-0 flex-col',
        'border-r border-border bg-surface',
        className
      )}
    >

      {/* Brand */}

      <div className="flex h-topbar shrink-0 items-center border-b border-border px-5">

        <NavLink
          to={ROUTES.OVERVIEW}
          onClick={onNavigate}
          className="flex items-center gap-3"
        >

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-panel bg-primary text-primary-foreground">
            <Layers size={22} aria-hidden="true" />
          </div>

          <div className="min-w-0">

            <p className="text-sm font-semibold tracking-tight text-foreground">
              Portfolio Studio
            </p>

            <p className="mt-0.5 text-xs text-muted">
              Admin workspace
            </p>

          </div>

        </NavLink>

      </div>

      {/* Navigation */}

      <nav
        aria-label="Admin navigation"
        className="min-h-0 flex-1 space-y-7 overflow-y-auto px-3 py-6"
      >

        {navigation.map((group) => (
          <div key={group.title}>

            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
              {group.title}
            </p>

            <div className="space-y-1">

              {group.items.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'relative flex items-center gap-3',
                        'rounded-control px-3 py-2.5',
                        'text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-surface-muted text-foreground'
                          : 'text-secondary hover:bg-surface-muted hover:text-foreground'
                      )
                    }
                  >

                    {({ isActive }) => (
                      <>
                        <Icon
                          size={19}
                          strokeWidth={1.8}
                          aria-hidden="true"
                          className="shrink-0"
                        />

                        <span className="flex-1">
                          {item.label}
                        </span>

                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="h-5 w-0.5 rounded-full bg-primary"
                          />
                        )}
                      </>
                    )}

                  </NavLink>
                )
              })}

            </div>

          </div>
        ))}

      </nav>

      {/* Owner Account */}

      <div className="shrink-0 border-t border-border p-4">

        {error && (
          <div
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-control bg-danger-light p-3 text-xs text-danger"
          >
            <AlertCircle
              size={15}
              className="shrink-0"
              aria-hidden="true"
            />

            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-muted text-secondary">
            <User size={19} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">

            <p className="text-sm font-medium text-foreground">
              Owner
            </p>

            <p
              title={user?.email}
              className="truncate text-xs text-muted"
            >
              {user?.email || 'Administrator'}
            </p>

          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            aria-label="Sign out"
            aria-busy={signingOut}
            title="Sign out"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-50"
          >

            {signingOut ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <LogOut size={18} aria-hidden="true" />
            )}

          </button>

        </div>

      </div>

    </aside>
  )
}
