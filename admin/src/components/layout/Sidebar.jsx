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
        'glass-sidebar',
        'flex h-full w-full min-w-0 flex-col',
        'overflow-hidden',
        className
      )}
    >

      {/* Brand */}

      <div
        className="
          flex shrink-0 items-center
          px-4 pb-5 pt-5
        "
      >

        <NavLink
          to={ROUTES.OVERVIEW}
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5"
        >

          <div
            className="
              flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-[10px]
              border border-white/15
              bg-white/10
              text-foreground
              shadow-sm
            "
          >
            <Layers
              size={19}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>

          <span
            className="
              truncate text-sm
              font-extrabold
              tracking-tight
              text-foreground
            "
          >
            Portfolio Studio
          </span>

        </NavLink>

      </div>

      {/* Navigation */}

      <nav
        aria-label="Admin navigation"
        className="
          min-h-0 flex-1
          space-y-6 overflow-y-auto
          px-2.5 pb-4
        "
      >

        {navigation.map((group) => (
          <div key={group.title}>

            {/* Navigation Group */}

            <p
              className="
                mb-2 px-3
                text-[10px]
                font-bold uppercase
                tracking-wider
                text-muted
              "
            >
              {group.title}
            </p>

            {/* Navigation Items */}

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
                        'group relative flex items-center',
                        'gap-2.5 rounded-control',
                        'border border-transparent',
                        'px-3 py-2.5',
                        'text-[13px] font-semibold',
                        'transition-all duration-200',

                        isActive
                          ? [
                              'border-white/5',
                              'bg-white/10',
                              'text-foreground',
                              'shadow-sm',
                            ].join(' ')
                          : [
                              'text-secondary',
                              'hover:bg-white/5',
                              'hover:text-foreground',
                            ].join(' ')
                      )
                    }
                  >

                    {({ isActive }) => (
                      <>

                        {/* Active Indicator */}

                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="
                              absolute left-0
                              top-1/2 h-4 w-[2px]
                              -translate-y-1/2
                              rounded-full
                              bg-info
                            "
                          />
                        )}

                        {/* Navigation Icon */}

                        <Icon
                          size={17}
                          strokeWidth={1.7}
                          aria-hidden="true"
                          className="
                            shrink-0
                            transition-colors
                            duration-200
                          "
                        />

                        {/* Navigation Label */}

                        <span className="min-w-0 flex-1 truncate">
                          {item.label}
                        </span>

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