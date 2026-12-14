
import { useState } from 'react'
import { Navigate } from 'react-router-dom'

import {
  Layers,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

export default function Login() {
  const { user, isAdmin, loading, login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    if (submitting) return

    setError('')
    setSubmitting(true)

    try {
      await login(email.trim(), password)
      setPassword('')
    } catch (error) {
      console.error('Login failed:', error)
      setError(error.message || 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main
        role="status"
        className="flex min-h-screen items-center justify-center bg-slate-50"
      >
        <LoaderCircle
          size={28}
          className="animate-spin text-neutral-900"
          aria-hidden="true"
        />

        <span className="sr-only">
          Verifying your session...
        </span>
      </main>
    )
  }

  if (user && isAdmin) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5 py-10">

      {/* Brand */}

      <div className="mb-8 flex items-center gap-3">

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-900 text-white">
          <Layers size={22} />
        </div>

        <span className="text-xl font-semibold tracking-tight text-neutral-900">
          Portfolio Studio
        </span>

      </div>

      {/* Login Card */}

      <section className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">

        {/* Heading */}

        <div className="mb-8">

          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Sign in to manage your portfolio.
          </p>

        </div>

        {/* Error Message */}

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Email */}

          <div>

            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-neutral-700"
            >
              Email address
            </label>

            <div className="relative">

              <Mail
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="Enter your email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
                disabled={submitting}
                className="w-full rounded-lg border border-neutral-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 disabled:opacity-60"
              />

            </div>

          </div>

          {/* Password */}

          <div>

            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-neutral-700"
            >
              Password
            </label>

            <div className="relative">

              <Lock
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />

              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                required
                disabled={submitting}
                className="w-full rounded-lg border border-neutral-300 bg-white py-3 pl-10 pr-12 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10 disabled:opacity-60"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-neutral-400 transition hover:text-neutral-900"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>

          </div>

          {/* Submit Button */}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {submitting ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />

                Signing in...
              </>
            ) : (
              <>
                Sign in

                <ArrowRight size={17} />
              </>
            )}

          </button>

        </form>

        {/* Security Notice */}

        <div className="mt-7 flex items-center justify-center gap-2 border-t border-neutral-100 pt-5 text-xs text-neutral-500">

          <ShieldCheck size={15} />

          Authorized access only

        </div>

      </section>

      {/* Footer */}

      <footer className="mt-8 text-center text-xs text-neutral-400">
        Portfolio Studio · Private administration
      </footer>

    </main>
  )
}
