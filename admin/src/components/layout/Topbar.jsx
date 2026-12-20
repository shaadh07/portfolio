import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  Link,
  matchPath,
  useLocation,
} from 'react-router-dom'

import {
  Menu,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  User,
  Settings,
  LogOut,
  LoaderCircle,
  Maximize,
  Minimize,
} from 'lucide-react'

import { ROUTES } from '../../constants/routes'
import { navigation } from '../../config/navigation'
import useAuth from '../../hooks/useAuth'

const portfolioUrl =
  import.meta.env.VITE_PUBLIC_PORTFOLIO_URL ||
  'https://shaadh07.github.io/portfolio/'

/* Breadcrumbs */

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

/* Topbar Component */

export default function Topbar({
  onMenuClick,
  mobileMenuOpen = false,
}) {
  const { user, logout } = useAuth()

  const { pathname } = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)

  const [signingOut, setSigningOut] = useState(false)

  const [error, setError] = useState('')

  const [isFullscreen, setIsFullscreen] = useState(
    () => Boolean(document.fullscreenElement)
  )

  const accountRef = useRef(null)
  const triggerRef = useRef(null)

  const breadcrumbs = getBreadcrumbs(pathname)

  const currentPage =
    breadcrumbs[breadcrumbs.length - 1]

  /* Fullscreen Mode */

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(
        Boolean(document.fullscreenElement)
      )
    }

    document.addEventListener(
      'fullscreenchange',
      handleFullscreenChange
    )

    return () => {
      document.removeEventListener(
        'fullscreenchange',
        handleFullscreenChange
      )
    }
  }, [])

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await document.documentElement.requestFullscreen()
      }
    } catch (error) {
      console.error('Fullscreen error:', error)

      window.alert(
        'Fullscreen mode is unavailable in this browser.'
      )
    }
  }

  /* Account Dropdown Dismissal */

  useEffect(() => {
    if (!menuOpen) return

    function handleOutsideClick(event) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setMenuOpen(false)
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener(
      'pointerdown',
      handleOutsideClick
    )

    document.addEventListener(
      'keydown',
      handleEscape
    )

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsideClick
      )

      document.removeEventListener(
        'keydown',
        handleEscape
      )
    }
  }, [menuOpen])

  /* Logout */

  async function handleLogout() {
    if (signingOut) return

    setSigningOut(true)
    setError('')

    try {
      await logout()

      setMenuOpen(false)
    } catch {
      setError(
        'Unable to sign out. Please try again.'
      )
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header
      className="
        glass-topbar sticky top-3 z-30
        flex h-topbar shrink-0
        items-center justify-between
        gap-3 px-3 sm:px-4
      "
    >

      {/* Left Section */}

      <div className="flex min-w-0 items-center gap-2">

        {/* Mobile Navigation */}

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-sidebar"
          className="
            flex h-9 w-9 shrink-0
            items-center justify-center
            rounded-control
            text-secondary
            transition-colors
            hover:bg-white/10
            hover:text-foreground
            lg:hidden
          "
        >

          <Menu
            size={20}
            aria-hidden="true"
          />

        </button>

        {/* Desktop Breadcrumbs */}

        <nav
          aria-label="Breadcrumb"
          className="hidden min-w-0 sm:block"
        >

          <ol className="flex items-center gap-2 text-xs">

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
                      size={13}
                      aria-hidden="true"
                      className="shrink-0 text-muted"
                    />
                  )}

                  {isLast ? (

                    <span
                      aria-current="page"
                      className="
                        truncate font-bold
                        text-foreground
                      "
                    >
                      {item.label}
                    </span>

                  ) : (

                    <Link
                      to={item.path}
                      className="
                        whitespace-nowrap
                        text-muted
                        transition-colors
                        hover:text-foreground
                      "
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

        <span
          className="
            truncate text-sm
            font-bold text-foreground
            sm:hidden
          "
        >
          {currentPage.label}
        </span>

      </div>

      {/* Right Section */}

      <div className="flex shrink-0 items-center gap-2">

        {/* View Portfolio */}

        <a
          href={portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View portfolio in a new tab"
          title="View portfolio"
          className="
            inline-flex h-9 items-center
            justify-center gap-2
            rounded-control
            border border-border
            bg-white/5 px-2.5
            text-xs font-semibold
            text-secondary
            transition-all duration-200
            hover:bg-white/10
            hover:text-foreground
            sm:px-3
          "
        >

          <ExternalLink
            size={15}
            strokeWidth={1.8}
            aria-hidden="true"
          />

          <span className="hidden sm:inline">
            View portfolio
          </span>

        </a>

        {/* Fullscreen Toggle */}

        {document.fullscreenEnabled && (
          <button
            type="button"
            onClick={toggleFullscreen}
            title={
              isFullscreen
                ? 'Exit fullscreen'
                : 'Enter fullscreen'
            }
            aria-label={
              isFullscreen
                ? 'Exit fullscreen'
                : 'Enter fullscreen'
            }
            aria-pressed={isFullscreen}
            className="
              flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-control
              border border-border
              bg-white/5
              text-secondary
              transition-all duration-200
              hover:bg-white/10
              hover:text-foreground
            "
          >

            {isFullscreen ? (

              <Minimize
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />

            ) : (

              <Maximize
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />

            )}

          </button>
        )}

        {/* Divider */}

        <div
          aria-hidden="true"
          className="
            mx-1 hidden h-6 w-px
            bg-border sm:block
          "
        />

        {/* Owner Account */}

        <div
          ref={accountRef}
          className="relative"

          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') {
              setMenuOpen(true)
            }
          }}

          onPointerLeave={(event) => {
            if (
              event.pointerType === 'mouse' &&
              !signingOut &&
              !accountRef.current?.contains(
                document.activeElement
              )
            ) {
              setMenuOpen(false)
            }
          }}

          onBlur={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget
              ) &&
              !signingOut
            ) {
              setMenuOpen(false)
            }
          }}
        >

          {/* Account Trigger */}

          <button
            ref={triggerRef}
            type="button"
            onClick={() =>
              setMenuOpen((previous) => !previous)
            }
            aria-label="Owner account"
            aria-expanded={menuOpen}
            aria-controls="owner-dropdown"
            className="
              flex items-center gap-2
              rounded-control p-1.5
              transition-colors duration-200
              hover:bg-white/10
            "
          >

            <span
              className="
                hidden text-xs font-semibold
                text-foreground sm:block
              "
            >
              Owner
            </span>

            <span
              className="
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-full
                border border-white/15
                bg-white/10
                text-foreground
              "
            >

              <User
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
              />

            </span>

            <ChevronDown
              size={13}
              aria-hidden="true"
              className={`
                hidden text-muted sm:block
                transition-transform duration-200
                ${menuOpen ? 'rotate-180' : ''}
              `}
            />

          </button>

          {/* Account Dropdown */}

          {menuOpen && (

            <div
              id="owner-dropdown"
              className="
                absolute right-0 top-full
                z-50 w-56 pt-2
              "
            >

              <div
                className="
                  glass-popover
                  overflow-hidden p-1.5
                "
              >

                {/* Account Information */}

                <div className="px-3 py-3">

                  <p className="text-sm font-bold text-foreground">
                    Owner
                  </p>

                  <p
                    className="mt-1 truncate text-xs text-muted"
                    title={user?.email}
                  >
                    {user?.email || 'Administrator'}
                  </p>

                </div>

                <div className="my-1 border-t border-border" />

                {/* Settings */}

                <Link
                  to={ROUTES.SETTINGS}
                  onClick={() => setMenuOpen(false)}
                  className="
                    flex items-center gap-3
                    rounded-control px-3 py-2.5
                    text-xs font-semibold
                    text-secondary
                    transition-colors
                    hover:bg-white/10
                    hover:text-foreground
                  "
                >

                  <Settings
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                  Settings

                </Link>

                <div className="my-1 border-t border-border" />

                {/* Sign Out */}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  aria-busy={signingOut}
                  className="
                    flex w-full items-center gap-3
                    rounded-control px-3 py-2.5
                    text-left text-xs font-semibold
                    text-danger
                    transition-colors
                    hover:bg-danger-light
                    disabled:opacity-50
                  "
                >

                  {signingOut ? (

                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                      aria-hidden="true"
                    />

                  ) : (

                    <LogOut
                      size={16}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />

                  )}

                  {signingOut ? 'Signing out...' : 'Sign out'}

                </button>

                {/* Error Message */}

                {error && (
                  <p
                    role="alert"
                    className="
                      mt-1 rounded-control
                      bg-danger-light p-2
                      text-xs text-danger
                    "
                  >
                    {error}
                  </p>
                )}

              </div>

            </div>

          )}

        </div>

      </div>

    </header>
  )
}