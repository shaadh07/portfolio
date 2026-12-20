import {
  Suspense,
  useEffect,
  useState,
} from 'react'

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
    <div className="admin-glass-background min-h-dvh">

      {/* Desktop Sidebar */}

      <div
        className="
          fixed inset-y-0 left-0 z-40
          hidden w-sidebar
          p-3 lg:block
        "
      >
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}

      <MobileSidebar
        open={mobileMenuOpen}
        onClose={closeMobileMenu}
      />

      {/* Workspace */}

      <div
        className="
          flex min-h-dvh min-w-0
          flex-col lg:pl-sidebar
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

          {/* Topbar */}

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

              <Suspense
                fallback={
                  <div
                    className="
                      flex min-h-[50vh]
                      items-center justify-center
                    "
                  >
                    <Spinner label="Loading page..." />
                  </div>
                }
              >
                <Outlet />
              </Suspense>

            </div>

          </main>

        </div>

      </div>

    </div>
  )
}