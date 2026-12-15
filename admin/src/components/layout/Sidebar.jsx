import { NavLink } from 'react-router-dom'
import { Layers } from 'lucide-react'

import { navigation } from '../../config/navigation'
import { ROUTES } from '../../constants/routes'
import { cn } from '../../utils/cn'


export default function Sidebar({
  className,
  onNavigate,
}) {
  return (
    <aside
      className={cn(
        'flex h-full w-full shrink-0 flex-col',
        'glass-sidebar border',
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

          <div
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-panel bg-primary
              text-primary-foreground
            "
          >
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
                          ? 'bg-white/70 text-foreground shadow-panel'
                          : 'text-secondary hover:bg-white/30 hover:text-foreground'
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

    </aside>
  )
}