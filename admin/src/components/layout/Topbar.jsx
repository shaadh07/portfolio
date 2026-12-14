
import {
  Link,
  matchPath,
  useLocation,
} from 'react-router-dom'

import {
  Menu,
  ChevronRight,
  ExternalLink,
  User,
} from 'lucide-react'

import { ROUTES } from '../../constants/routes'
import { navigation } from '../../config/navigation'
import useAuth from '../../hooks/useAuth'

const portfolioUrl =
  import.meta.env.VITE_PUBLIC_PORTFOLIO_URL

function getBreadcrumbs(pathname) {
  const workspace = {
    label: 'Workspace',
    path: ROUTES.OVERVIEW,
  }

  if (
    matchPath(
      { path: ROUTES.PROJECT_CREATE, end: true },
      pathname
    )
  ) {
    return [
      workspace,
      {
        label: 'Projects',
        path: ROUTES.PROJECTS,
      },
      {
        label: 'New project',
      },
    ]
  }

  if (
    matchPath(
      { path: ROUTES.PROJECT_EDIT, end: true },
      pathname
    )
  ) {
    return [
      workspace,
      {
        label: 'Projects',
        path: ROUTES.PROJECTS,
      },
      {
        label: 'Edit project',
      },
    ]
  }

  const currentPage = navigation
    .flatMap((group) => group.items)
    .find((item) =>
      matchPath(
        { path: item.path, end: true },
        pathname
      )
    )

  return [
    workspace,
    {
      label: currentPage?.label || 'Page not found',
    },
  ]
}

export default function Topbar({
  onMenuClick,
  mobileMenuOpen = false,
}) {
  const { user } = useAuth()
  const { pathname } = useLocation()

  const breadcrumbs = getBreadcrumbs(pathname)

  const currentPage =
    breadcrumbs[breadcrumbs.length - 1]

  return (
    <header className="sticky top-0 z-30 flex h-topbar shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6">

      {/* Left Section */}

      <div className="flex min-w-0 items-center gap-3">

        {/* Mobile Menu */}

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-sidebar"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-secondary transition-colors hover:bg-surface-muted lg:hidden"
        >
          <Menu size={22} aria-hidden="true" />
        </button>

        <div
          aria-hidden="true"
          className="h-6 w-px bg-border lg:hidden"
        />

        {/* Desktop Breadcrumbs */}

        <nav
          aria-label="Breadcrumb"
          className="hidden min-w-0 sm:block"
        >

          <ol className="flex items-center gap-2 text-sm">

            {breadcrumbs.map((item, index) => {
              const isLast =
                index === breadcrumbs.length - 1

              return (
                <li
                  key={`${item.label}-${index}`}
                  className="flex min-w-0 items-center gap-2"
                >

                  {index > 0 && (
                    <ChevronRight
                      size={14}
                      aria-hidden="true"
                      className="shrink-0 text-muted"
                    />
                  )}

                  {isLast ? (
                    <span
                      aria-current="page"
                      className="truncate font-medium text-foreground"
                    >
                      {item.label}
                    </span>
                  ) : (
                    <Link
                      to={item.path}
                      className="whitespace-nowrap text-muted transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  )}

                </li>
              )
            })}

          </ol>

        </nav>

        {/* Mobile Page Title */}

        <span className="truncate text-sm font-semibold text-foreground sm:hidden">
          {currentPage.label}
        </span>

      </div>

      {/* Right Section */}

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">

        {/* Public Portfolio Link */}

        {portfolioUrl && (
          <a
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View public portfolio (opens in a new tab)"
            title="View portfolio"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-control border border-border bg-surface px-2.5 text-sm font-medium text-secondary transition-colors hover:bg-surface-muted hover:text-foreground sm:px-3"
          >

            <ExternalLink
              size={16}
              aria-hidden="true"
            />

            <span className="hidden sm:inline">
              View portfolio
            </span>

          </a>
        )}

        <div
          aria-hidden="true"
          className="hidden h-7 w-px bg-border sm:block"
        />

        {/* Owner Account */}

        <div
          title={user?.email || 'Administrator'}
          className="flex items-center gap-3"
        >

          <div className="hidden text-right xl:block">

            <p className="text-xs font-medium text-foreground">
              Owner
            </p>

            <p className="text-[11px] text-muted">
              Administrator
            </p>

          </div>

          <div
            role="img"
            aria-label="Owner account"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-muted text-secondary"
          >
            <User size={18} aria-hidden="true" />
          </div>

        </div>

      </div>

    </header>
  )
}
