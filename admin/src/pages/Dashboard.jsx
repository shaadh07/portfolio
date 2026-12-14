
import { useState } from 'react'

import {
  Layers,
  LogOut,
  ShieldCheck,
  FolderKanban,
  Award,
  FileText,
  ChartNoAxesCombined,
  LoaderCircle,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

const modules = [
  {
    title: 'Projects',
    description: 'Manage portfolio projects',
    icon: FolderKanban,
  },
  {
    title: 'Certificates',
    description: 'Manage certifications',
    icon: Award,
  },
  {
    title: 'Resume',
    description: 'Manage your resume',
    icon: FileText,
  },
  {
    title: 'Analytics',
    description: 'Monitor portfolio visitors',
    icon: ChartNoAxesCombined,
  },
]

export default function Dashboard() {
  const { user, logout } = useAuth()

  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setSigningOut(true)
    setError('')

    try {
      await logout()
    } catch {
      setError('Unable to sign out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}

      <header className="border-b border-neutral-200 bg-white">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white">
              <Layers size={22} />
            </div>

            <span className="text-lg font-semibold tracking-tight">
              Portfolio Studio
            </span>

          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
          >
            {signingOut ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <LogOut size={17} />
            )}

            {signingOut ? 'Signing out...' : 'Sign out'}
          </button>

        </div>

      </header>

      {/* Main Content */}

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

        {/* Page Heading */}

        <div className="mb-8">

          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Welcome to your portfolio administration panel.
          </p>

        </div>

        {/* Error Message */}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Authentication Status */}

        <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">

          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <ShieldCheck size={26} />
          </div>

          <h2 className="text-xl font-semibold text-neutral-900">
            You're successfully signed in
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Your owner account has been authenticated
            and authorized.
          </p>

          <div className="mt-6 border-t border-neutral-100 pt-5">

            <p className="text-xs text-neutral-500">
              Signed in as
            </p>

            <p className="mt-1 break-all text-sm font-medium text-neutral-900">
              {user?.email}
            </p>

            <div className="mt-4 flex items-center gap-2">

              <span className="h-2 w-2 rounded-full bg-green-500" />

              <span className="text-sm font-medium text-green-700">
                Owner access verified
              </span>

            </div>

          </div>

        </section>

        {/* Management Modules */}

        <section className="mt-8">

          <h2 className="mb-4 text-lg font-semibold">
            Management
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {modules.map((module) => {
              const Icon = module.icon

              return (
                <article
                  key={module.title}
                  className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm"
                >

                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
                    <Icon size={21} />
                  </div>

                  <h3 className="font-semibold text-neutral-900">
                    {module.title}
                  </h3>

                  <p className="mt-1 text-sm text-neutral-500">
                    {module.description}
                  </p>

                  <p className="mt-5 text-xs text-neutral-400">
                    Coming soon
                  </p>

                </article>
              )
            })}

          </div>

        </section>

        {/* Footer */}

        <footer className="mt-12 text-center text-xs text-neutral-400">
          Portfolio Studio · Private administration
        </footer>

      </main>

    </div>
  )
}
