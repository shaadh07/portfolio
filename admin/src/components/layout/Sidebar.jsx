import {
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import {
  NavLink,
  useLocation,
} from 'react-router-dom'

import { Layers } from 'lucide-react'

import { navigation } from '../../config/navigation'
import { ROUTES } from '../../constants/routes'
import { cn } from '../../utils/cn'

/* ========================================
   SIDEBAR
======================================== */

export default function Sidebar({
  className,
  onNavigate,
}) {
  const { pathname } = useLocation()

  const navigationRef = useRef(null)

  const [indicator, setIndicator] =
    useState(null)

  /* ========================================
     ACTIVE NAVIGATION POSITION
  ======================================== */

  useLayoutEffect(() => {
    const container = navigationRef.current

    if (!container) return

    function updateIndicator() {
      const activeLink = container.querySelector(
        'a[aria-current="page"]'
      )

      if (!activeLink) {
        setIndicator(null)
        return
      }

      const containerRect =
        container.getBoundingClientRect()

      const activeRect =
        activeLink.getBoundingClientRect()

      if (!activeRect.width || !activeRect.height) {
        return
      }

      const nextIndicator = {
        top: activeRect.top - containerRect.top,
        height: activeRect.height,
      }

      setIndicator((previous) => {
        if (
          previous &&
          previous.top === nextIndicator.top &&
          previous.height === nextIndicator.height
        ) {
          return previous
        }

        return nextIndicator
      })
    }

    updateIndicator()

    /* Handle responsive layout changes */

    const observer = new ResizeObserver(
      updateIndicator
    )

    observer.observe(container)

    const activeLink = container.querySelector(
      'a[aria-current="page"]'
    )

    if (activeLink) {
      observer.observe(activeLink)
    }

    return () => {
      observer.disconnect()
    }
  }, [pathname])

  /* ========================================
     SIDEBAR LAYOUT
  ======================================== */

  return (
    <aside
      className={cn(
        'glass-sidebar',
        'flex h-full w-full min-w-0 flex-col',
        'overflow-hidden',
        className
      )}
    >

      {/* ====================================
          BRAND
      ==================================== */}

      <div
        className="
          flex shrink-0 items-center
          px-4 pb-5 pt-5
        "
      >

        <NavLink
          to={ROUTES.OVERVIEW}
          onClick={onNavigate}
          className="
            group flex min-w-0
            items-center gap-2.5
          "
        >

          {/* Brand Icon */}

          <div
            className="
              flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-[10px]
              border border-white/15
              bg-white/10
              text-foreground
              shadow-sm
              transition-colors
              duration-150
              group-hover:bg-white/15
            "
          >
            <Layers
              size={19}
              strokeWidth={1.8}
              aria-hidden="true"
              className="
                motion-safe:transition-transform
                motion-safe:duration-150
                motion-safe:group-hover:scale-105
              "
            />
          </div>

          {/* Brand Name */}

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

      {/* ====================================
          NAVIGATION
      ==================================== */}

      <nav
        aria-label="Admin navigation"
        className="
          min-h-0 flex-1
          overflow-y-auto
          overflow-x-hidden
          px-2.5 pb-4
        "
      >

        <div
          ref={navigationRef}
          className="relative isolate"
        >

          {/* ==================================
              SLIDING ACTIVE BACKGROUND
          ================================== */}

          {indicator && (
            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute inset-x-0 top-0
                z-0
                rounded-control
                border border-white/[0.065]
                bg-white/[0.10]
                shadow-sm
                motion-safe:transition-transform
                motion-safe:duration-[180ms]
                motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]
              "
              style={{
                height: indicator.height,
                transform:
                  'translateY(' +
                  indicator.top +
                  'px)',
              }}
            >

              {/* Active Accent */}

              <span
                className="
                  absolute -left-px
                  top-1/2
                  h-4 w-[2px]
                  -translate-y-1/2
                  rounded-full
                  bg-info
                "
              />

            </div>
          )}

          {/* ==================================
              NAVIGATION GROUPS
          ================================== */}

          <div className="relative z-10 space-y-6">

            {navigation.map((group) => (
              <div key={group.title}>

                {/* Group Heading */}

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
                            'group relative',
                            'flex items-center',
                            'gap-2.5 rounded-control',
                            'border border-transparent',
                            'px-3 py-2.5',
                            'text-[13px] font-semibold',
                            'transition-colors duration-150',

                            isActive
                              ? 'text-foreground'
                              : [
                                  'text-secondary',
                                  'hover:bg-white/[0.055]',
                                  'hover:text-foreground',
                                ].join(' ')
                          )
                        }
                      >

                        {({ isActive }) => (
                          <>

                            {/* Navigation Icon */}

                            <Icon
                              size={17}
                              strokeWidth={
                                isActive ? 1.9 : 1.7
                              }
                              aria-hidden="true"
                              className={cn(
                                'shrink-0',

                                isActive
                                  ? 'text-foreground'
                                  : [
                                      'text-secondary',
                                      'group-hover:text-foreground',
                                    ].join(' ')
                              )}
                            />

                            {/* Navigation Label */}

                            <span
                              className="
                                min-w-0 flex-1
                                truncate
                              "
                            >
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

          </div>

        </div>

      </nav>

    </aside>
  )
}