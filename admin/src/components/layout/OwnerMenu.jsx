import { useEffect, useId, useRef, useState } from 'react'

import { Link } from 'react-router-dom'

import {
  User,
  ChevronDown,
  Settings,
  LogOut,
  LoaderCircle,
} from 'lucide-react'

import { ROUTES } from '../../constants/routes'
import { cn } from '../../utils/cn'
import useAuth from '../../hooks/useAuth'

export default function OwnerMenu({
  placement = 'topbar',
  onNavigate,
}) {
  const { user, logout } = useAuth()

  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')

  const containerRef = useRef(null)
  const triggerRef = useRef(null)

  const menuId = useId()

  const isSidebar = placement === 'sidebar'

  useEffect(() => {
    if (!open) return

    function handleOutsideClick(event) {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  async function handleLogout() {
    if (signingOut) return

    setSigningOut(true)
    setError('')

    try {
      await logout()
      setOpen(false)
    } catch {
      setError('Unable to sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  const menuItemClass = `
    flex w-full items-center gap-3
    rounded-control px-3 py-2.5
    text-left text-sm font-medium
    transition-colors
    hover:bg-black/5
  `

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative',
        isSidebar && 'w-full'
      )}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          setOpen(true)
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse') return

        const active = document.activeElement

        if (
          containerRef.current?.contains(active) &&
          active !== triggerRef.current
        ) {
          return
        }

        if (!signingOut) setOpen(false)
      }}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget) &&
          !signingOut
        ) {
          setOpen(false)
        }
      }}
    >
      {/* Account trigger */}

      <button
        ref={triggerRef}
        type="button"
        aria-label="Owner account options"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={(event) => {
          if (event.detail === 0) {
            setOpen((previous) => !previous)
          } else {
            setOpen(true)
          }
        }}
        className={cn(
          'flex items-center gap-3 rounded-panel',
          'p-2 text-left transition-colors',
          'hover:bg-white/60',
          open && 'bg-white/60',
          isSidebar && 'w-full'
        )}
      >
        <div
          className="
            flex h-10 w-10 shrink-0
            items-center justify-center
            rounded-full border border-white/70
            bg-white/40 text-secondary
          "
        >
          <User size={19} aria-hidden="true" />
        </div>

        <span
          className={cn(
            'min-w-0',
            isSidebar ? 'flex-1' : 'hidden xl:block'
          )}
        >
          <span
            className="
              block text-sm font-semibold
              text-foreground
            "
          >
            Owner
          </span>
        </span>

        <ChevronDown
          size={15}
          aria-hidden="true"
          className={cn(
            'shrink-0 text-muted transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>

      {/* Account dropdown */}

      {open && (
        <div
          id={menuId}
          className={cn(
            'absolute z-50',
            isSidebar
              ? 'bottom-full left-0 w-full pb-2'
              : 'right-0 top-full w-60 pt-2'
          )}
        >
          <div
            className="
              glass-popover rounded-panel
              border border-white/70 p-2
            "
          >
            {/* Account information */}

            <div className="px-3 py-3">
              <p className="text-sm font-semibold text-foreground">
                Owner
              </p>

              <p
                title={user?.email}
                className="mt-1 truncate text-xs text-muted"
              >
                {user?.email || 'Administrator'}
              </p>
            </div>

            <div className="my-1 border-t border-border" />

            {/* Account settings */}

            <Link
              to={ROUTES.SETTINGS}
              className={cn(
                menuItemClass,
                'text-foreground'
              )}
              onClick={() => {
                setOpen(false)
                onNavigate?.()
              }}
            >
              <Settings size={17} aria-hidden="true" />
              Account settings
            </Link>

            <div className="my-1 border-t border-border" />

            {/* Sign out */}

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className={cn(
                menuItemClass,
                'text-danger disabled:opacity-50'
              )}
            >
              {signingOut ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <LogOut size={17} aria-hidden="true" />
              )}

              {signingOut ? 'Signing out...' : 'Sign out'}
            </button>

            {error && (
              <p role="alert" className="p-2 text-xs text-danger">
                {error}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}