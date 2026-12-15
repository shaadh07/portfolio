
import { Suspense, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Spinner from '../components/ui/Spinner'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import MobileSidebar from '../components/layout/MobileSidebar'

export default function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      '(min-width: 1024px)'
    )

    function handleResize(event) {
      if (event.matches) {
        setMobileMenuOpen(false)
      }
    }

    mediaQuery.addEventListener(
      'change',
      handleResize
    )

    return () => {
      mediaQuery.removeEventListener(
        'change',
        handleResize
      )
    }
  }, [])

  function openMobileMenu() {
    setMobileMenuOpen(true)
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false)
  }

  return (
    <div className="min-h-dvh admin-glass-background">

      {/* Desktop Sidebar */}

      <div className="fixed inset-y-0 left-0 z-40 hidden w-sidebar p-3 lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}

      <MobileSidebar
        open={mobileMenuOpen}
        onClose={closeMobileMenu}
      />

      {/* Main Workspace */}

      <div className="flex min-h-dvh min-w-0 flex-col lg:pl-sidebar">

        <Topbar
          onMenuClick={openMobileMenu}
          mobileMenuOpen={mobileMenuOpen}
        />

        <main
          id="main-content"
          className="min-w-0 flex-1"
        >
          <div className="mx-auto w-full max-w-screen-2xl p-4 sm:p-6 lg:p-8">

            <Suspense
              fallback={
                <div className="flex min-h-[50vh] items-center justify-center">
                  <Spinner label="Loading page..." />
                </div>
              }
            >
              <Outlet />
            </Suspense>

          </div>
        </main>

        {/* Footer */}

        <footer className="border-t border-border px-4 py-4 sm:px-6 lg:px-8">

          <div className="mx-auto flex max-w-screen-2xl flex-col gap-1 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">

            <span>
              Portfolio Studio
            </span>

            <span>
              Private administration workspace
            </span>

          </div>

        </footer>

      </div>

    </div>
  )
}
