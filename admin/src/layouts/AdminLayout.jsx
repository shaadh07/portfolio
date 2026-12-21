import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react'

import {
  Outlet,
  useLocation,
} from 'react-router-dom'

import Spinner from '../components/ui/Spinner'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import MobileSidebar from '../components/layout/MobileSidebar'

/* ========================================
   PAGE LOADING
======================================== */

function PageLoading() {
  return (
    <div
      role="status"
      className="
        motion-fade
        flex min-h-[50vh]
        items-center justify-center
      "
    >
      <Spinner label="Loading page..." />
    </div>
  )
}

/* ========================================
   ADMIN LAYOUT
======================================== */

export default function AdminLayout() {
  const { pathname } = useLocation()

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false)

  /* ========================================
     MOBILE NAVIGATION
  ======================================== */

  const openMobileMenu = useCallback(() => {
    setMobileMenuOpen(true)
  }, [])

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false)
  }, [])

  /* Close mobile navigation on desktop */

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

  /* ========================================
     PAGE NAVIGATION
  ======================================== */

  useLayoutEffect(() => {
    setMobileMenuOpen(false)

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname])

  /* ========================================
     WORKSPACE
  ======================================== */

  return (
    <div
      className="
        admin-glass-background
        min-h-dvh
      "
    >

      {/* Desktop Sidebar */}

      <div
        className="
          fixed inset-y-0 left-0
          z-40 hidden
          w-sidebar p-3
          lg:block
        "
      >
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}

      <MobileSidebar
        open={mobileMenuOpen}
        onClose={closeMobileMenu}
      />

      {/* Main Workspace */}

      <div
        className="
          flex min-h-dvh min-w-0
          flex-col
          lg:pl-sidebar
        "
      >

        <div
          className="
            flex min-h-dvh min-w-0
            flex-1 flex-col
            px-3 pb-3 pt-3
            sm:px-4
            lg:pl-0 lg:pr-3
          "
        >

          {/* Persistent Topbar */}

          <Topbar
            onMenuClick={openMobileMenu}
            mobileMenuOpen={mobileMenuOpen}
          />

          {/* Main Content */}

          <main
            id="main-content"
            className="min-w-0 flex-1"
          >

            <div
              className="
                mx-auto w-full
                max-w-screen-2xl
                px-1 py-5
                sm:px-3
                lg:px-4 lg:py-6
                2xl:px-5
              "
            >

              {/* Lazy Loaded Page */}

              <Suspense fallback={<PageLoading />}>

                {/* Page Transition */}

                <div
                  key={pathname}
                  className="
                    motion-page
                    min-w-0
                  "
                >
                  <Outlet />
                </div>

              </Suspense>

            </div>

          </main>

        </div>

      </div>

    </div>
  )
}