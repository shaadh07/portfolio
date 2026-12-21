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
import { cn } from '../../utils/cn'

import useAuth from '../../hooks/useAuth'

/* ========================================
   PORTFOLIO URL
======================================== */

const portfolioUrl =
  import.meta.env.VITE_PUBLIC_PORTFOLIO_URL ||
  'https://shaadh07.github.io/portfolio/'

/* ========================================
   BREADCRUMBS
======================================== */

function getBreadcrumbs(pathname) {
  const workspace = {
    label: 'Workspace',
    path: ROUTES.OVERVIEW,
  }

  const projects = {
    label: 'Projects',
    path: ROUTES.PROJECTS,
  }

  if (
    matchPath(
      {
        path: ROUTES.PROJECT_CREATE,
        end: true,
      },
      pathname
    )
  ) {
    return [
      workspace,
      projects,
      {
        label: 'New project',
      },
    ]
  }

  if (
    matchPath(
      {
        path: ROUTES.PROJECT_EDIT,
        end: true,
      },
      pathname
    )
  ) {
    return [
      workspace,
      projects,
      {
        label: 'Edit project',
      },
    ]
  }

  const currentPage = navigation
    .flatMap((group) => group.items)
    .find((item) =>
      matchPath(
        {
          path: item.path,
          end: true,
        },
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

/* ========================================
   TOPBAR
======================================== */

export default function Topbar({
  onMenuClick,
  mobileMenuOpen = false,
}) {
  const { user, logout } = useAuth()

  const { pathname } = useLocation()

  /* Account Menu */

  const [menuState, setMenuState] =
    useState('closed')

  const menuOpen = menuState !== 'closed'

  const [signingOut, setSigningOut] =
    useState(false)

  const [error, setError] = useState('')

  /* Fullscreen */

  const [isFullscreen, setIsFullscreen] =
    useState(
      () => Boolean(document.fullscreenElement)
    )

  /* References */

  const accountRef = useRef(null)
  const triggerRef = useRef(null)
  const closeTimerRef = useRef(null)

  /* Breadcrumbs */

  const breadcrumbs = getBreadcrumbs(pathname)

  const currentPage =
    breadcrumbs[breadcrumbs.length - 1]

  /* ========================================
     FULLSCREEN MANAGEMENT
  ======================================== */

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
        await document.documentElement
          .requestFullscreen()
      }
    } catch (error) {
      console.error(
        'Fullscreen error:',
        error
      )

      window.alert(
        'Fullscreen mode is unavailable in this browser.'
      )
    }
  }

  /* ========================================
     ACCOUNT MENU MANAGEMENT
  ======================================== */

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(
        closeTimerRef.current
      )

      closeTimerRef.current = null
    }
  }

  function closeAccountMenu() {
    clearCloseTimer()
    setMenuState('closed')
  }

  /* Open on Mouse Hover */

  function handlePointerEnter(event) {
    if (event.pointerType !== 'mouse') {
      return
    }

    clearCloseTimer()

    setMenuState((previous) =>
      previous === 'closed'
        ? 'hover'
        : previous
    )
  }

  /* Close on Mouse Leave */

  function handlePointerLeave(event) {
    if (
      event.pointerType !== 'mouse' ||
      signingOut ||
      menuState !== 'hover'
    ) {
      return
    }

    clearCloseTimer()

    closeTimerRef.current =
      window.setTimeout(() => {
        if (
          !accountRef.current?.contains(
            document.activeElement
          )
        ) {
          setMenuState((previous) =>
            previous === 'hover'
              ? 'closed'
              : previous
          )
        }

        closeTimerRef.current = null
      }, 120)
  }

  /* Click to Pin or Close */

  function toggleAccountMenu() {
    clearCloseTimer()

    setMenuState((previous) =>
      previous === 'pinned'
        ? 'closed'
        : 'pinned'
    )
  }

  /* Keyboard Focus */

  function handleAccountBlur(event) {
    if (
      !event.currentTarget.contains(
        event.relatedTarget
      ) &&
      !signingOut
    ) {
      closeAccountMenu()
    }
  }

  /* Close on Route Change */

  useEffect(() => {
    clearCloseTimer()
    setMenuState('closed')
    setError('')
  }, [pathname])

  /* Timer Cleanup */

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(
          closeTimerRef.current
        )
      }
    }
  }, [])

  /* Outside Click and Escape */

  useEffect(() => {
    if (!menuOpen) return

    function handleOutsideClick(event) {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setMenuState('closed')
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMenuState('closed')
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

  /* ========================================
     LOGOUT
  ======================================== */

  async function handleLogout() {
    if (signingOut) return

    clearCloseTimer()

    setSigningOut(true)
    setMenuState('pinned')
    setError('')

    try {
      await logout()

      closeAccountMenu()
    } catch {
      setError(
        'Unable to sign out. Please try again.'
      )

      setMenuState('pinned')
    } finally {
      setSigningOut(false)
    }
  }

  /* ========================================
     TOPBAR LAYOUT
  ======================================== */

  return (
    <header
      className="
        glass-topbar
        sticky top-3 z-30
        flex h-topbar shrink-0
        items-center justify-between
        gap-3 px-3 sm:px-4
      "
    >

      {/* ====================================
          LEFT SECTION
      ==================================== */}

      <div
        className="
          flex min-w-0
          items-center gap-2
        "
      >

        {/* Mobile Navigation */}

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-sidebar"
          className="
            group flex h-9 w-9 shrink-0
            items-center justify-center
            rounded-control
            text-secondary
            hover:bg-white/10
            hover:text-foreground
            lg:hidden
          "
        >
          <Menu
            size={20}
            strokeWidth={1.8}
            aria-hidden="true"
            className="
              motion-safe:transition-transform
              motion-safe:duration-150
              motion-safe:group-hover:scale-105
            "
          />
        </button>

        {/* Desktop Breadcrumbs */}

        <nav
          aria-label="Breadcrumb"
          className="hidden min-w-0 sm:block"
        >

          <ol
            className="
              flex min-w-0
              items-center gap-2
              text-xs
            "
          >

            {breadcrumbs.map((item, index) => {
              const isLast =
                index === breadcrumbs.length - 1

              return (
                <li
                  key={item.label + '-' + index}
                  className="
                    flex min-w-0
                    items-center gap-2
                  "
                >

                  {index > 0 && (
                    <ChevronRight
                      size={13}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className="shrink-0 text-muted"
                    />
                  )}

                  {isLast ? (

                    <span
                      aria-current="page"
                      className="
                        motion-fade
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
          key={pathname}
          className="
            motion-fade
            truncate text-sm
            font-bold text-foreground
            sm:hidden
          "
        >
          {currentPage.label}
        </span>

      </div>

      {/* ====================================
          RIGHT SECTION
      ==================================== */}

      <div
        className="
          flex shrink-0
          items-center gap-2
        "
      >

        {/* View Portfolio */}

        <a
          href={portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View portfolio in a new tab"
          title="View portfolio"
          className="
            group inline-flex h-9
            items-center justify-center
            gap-2 rounded-control
            border border-border
            bg-white/5 px-2.5
            text-xs font-semibold
            text-secondary
            hover:border-border-strong
            hover:bg-white/10
            hover:text-foreground
            sm:px-3
          "
        >

          <ExternalLink
            size={15}
            strokeWidth={1.8}
            aria-hidden="true"
            className="
              motion-safe:transition-transform
              motion-safe:duration-150
              motion-safe:ease-out
              motion-safe:group-hover:translate-x-0.5
              motion-safe:group-hover:-translate-y-0.5
            "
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
              group flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-control
              border border-border
              bg-white/5
              text-secondary
              hover:border-border-strong
              hover:bg-white/10
              hover:text-foreground
            "
          >

            {isFullscreen ? (

              <Minimize
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
                className="
                  motion-fade
                  motion-safe:transition-transform
                  motion-safe:duration-150
                  motion-safe:group-hover:scale-90
                "
              />

            ) : (

              <Maximize
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
                className="
                  motion-fade
                  motion-safe:transition-transform
                  motion-safe:duration-150
                  motion-safe:group-hover:scale-110
                "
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

        {/* ==================================
            OWNER ACCOUNT
        ================================== */}

        <div
          ref={accountRef}
          className="relative"
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onBlur={handleAccountBlur}
        >

          {/* Account Trigger */}

          <button
            ref={triggerRef}
            type="button"
            onClick={toggleAccountMenu}
            aria-label="Owner account"
            aria-expanded={menuOpen}
            aria-controls="owner-dropdown"
            className={cn(
              'group flex items-center gap-2',
              'rounded-control p-1.5',
              'hover:bg-white/10',

              menuOpen && 'bg-white/[0.08]'
            )}
          >

            {/* Owner Label */}

            <span
              className="
                hidden text-xs font-semibold
                text-foreground sm:block
              "
            >
              Owner
            </span>

            {/* Avatar */}

            <span
              className={cn(
                'flex h-8 w-8 shrink-0',
                'items-center justify-center',
                'rounded-full border',
                'text-foreground',
                'transition-colors duration-150',

                menuOpen
                  ? 'border-white/25 bg-white/15'
                  : 'border-white/15 bg-white/10'
              )}
            >

              <User
                size={16}
                strokeWidth={1.8}
                aria-hidden="true"
                className="
                  motion-safe:transition-transform
                  motion-safe:duration-150
                  motion-safe:group-hover:scale-110
                "
              />

            </span>

            {/* Animated Arrow */}

            <ChevronDown
              size={13}
              strokeWidth={1.8}
              aria-hidden="true"
              className={cn(
                'hidden text-muted sm:block',
                'motion-safe:transition-transform',
                'motion-safe:duration-150',
                'motion-safe:ease-out',

                menuOpen && 'rotate-180'
              )}
            />

          </button>

          {/* ==================================
              OWNER DROPDOWN
          ================================== */}

          <div
            id="owner-dropdown"
            aria-hidden={!menuOpen}
            className={cn(
              'absolute right-0 top-full z-50',
              'w-56 max-w-[calc(100vw-2rem)]',
              'origin-top-right pt-2',
              'transition-[opacity,transform,translate,scale,visibility]',
              'ease-out',

              menuOpen
                ? [
                    'visible',
                    'pointer-events-auto',
                    'translate-y-0',
                    'scale-100',
                    'opacity-100',
                    'duration-150',
                  ].join(' ')
                : [
                    'invisible',
                    'pointer-events-none',
                    '-translate-y-1',
                    'scale-[0.98]',
                    'opacity-0',
                    'duration-100',
                  ].join(' ')
            )}
          >

            <div
              className="
                glass-popover
                overflow-hidden p-1.5
              "
              style={{ animation: 'none' }}
            >

              {/* Account Information */}

              <div className="px-3 py-3">

                <p
                  className="
                    text-sm font-bold
                    text-foreground
                  "
                >
                  Owner
                </p>

                <p
                  className="
                    mt-1 truncate
                    text-xs text-muted
                  "
                  title={user?.email}
                >
                  {user?.email || 'Administrator'}
                </p>

              </div>

              {/* Divider */}

              <div
                className="
                  my-1 border-t border-border
                "
              />

              {/* Settings */}

              <Link
                to={ROUTES.SETTINGS}
                onClick={closeAccountMenu}
                tabIndex={menuOpen ? 0 : -1}
                className="
                  group flex items-center
                  gap-3 rounded-control
                  px-3 py-2.5
                  text-xs font-semibold
                  text-secondary
                  hover:bg-white/[0.08]
                  hover:text-foreground
                "
              >

                <Settings
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  className="
                    motion-safe:transition-transform
                    motion-safe:duration-200
                    motion-safe:ease-out
                    motion-safe:group-hover:rotate-45
                  "
                />

                Settings

              </Link>

              {/* Divider */}

              <div
                className="
                  my-1 border-t border-border
                "
              />

              {/* Sign Out */}

              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                aria-busy={signingOut}
                tabIndex={menuOpen ? 0 : -1}
                className="
                  group flex w-full
                  items-center gap-3
                  rounded-control
                  px-3 py-2.5
                  text-left text-xs
                  font-semibold text-danger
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
                    className="
                      motion-safe:transition-transform
                      motion-safe:duration-150
                      motion-safe:ease-out
                      motion-safe:group-hover:translate-x-0.5
                    "
                  />

                )}

                {signingOut
                  ? 'Signing out...'
                  : 'Sign out'}

              </button>

              {/* Error Message */}

              {error && (
                <p
                  role="alert"
                  className="
                    motion-fade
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

        </div>

      </div>

    </header>
  )
}