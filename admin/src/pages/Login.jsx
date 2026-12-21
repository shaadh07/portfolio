import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'

import {
  Layers,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import useAuth from '../hooks/useAuth'

/* Login Success Popup */

function LoginSuccess() {
  return (
    <main
      className="
        admin-glass-background
        flex min-h-dvh
        items-center justify-center
        px-5 py-10
      "
    >

      <section
        role="status"
        aria-live="polite"
        className="
          login-success-panel
          glass-dialog
          flex w-full max-w-xs
          flex-col items-center
          justify-center
          gap-6 px-8 py-10
          text-center
        "
      >

        {/* Animated Success Icon */}

        <svg
          viewBox="0 0 100 100"
          className="login-success-icon h-24 w-24"
          fill="none"
          aria-hidden="true"
        >

          {/* Soft Green Background */}

          <circle
            cx="50"
            cy="50"
            r="40"
            fill="var(--color-success)"
            fillOpacity="0.035"
          />

          {/* Animated Circle */}

          <circle
            cx="50"
            cy="50"
            r="40"
            pathLength="100"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="login-success-ring"
          />

          {/* Animated Tick */}

          <path
            d="M30 51 L44 65 L70 38"
            pathLength="100"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="login-success-tick"
          />

        </svg>

        {/* Success Message */}

        <h2
          className="
            motion-fade
            text-lg font-semibold
            tracking-tight
            text-foreground
          "
        >
          Access granted
        </h2>

      </section>

    </main>
  )
}

/* Login Page */

export default function Login() {
  const { user, isAdmin, loading, login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [showPassword, setShowPassword] =
    useState(false)

  const [submitting, setSubmitting] =
    useState(false)

  const [error, setError] = useState('')

  const [loginSucceeded, setLoginSucceeded] =
    useState(false)

  const [successFinished, setSuccessFinished] =
    useState(false)

  /* Success Popup State */

  const showSuccess =
    !loading &&
    !submitting &&
    Boolean(user) &&
    isAdmin &&
    loginSucceeded &&
    !successFinished

  /* Automatic Dashboard Redirect */

  useEffect(() => {
    if (!showSuccess) return

    const timer = window.setTimeout(() => {
      setSuccessFinished(true)
    }, 1200)

    return () => {
      window.clearTimeout(timer)
    }
  }, [showSuccess])

  /* Login Submission */

  async function handleSubmit(event) {
    event.preventDefault()

    if (submitting) return

    setError('')
    setSubmitting(true)
    setLoginSucceeded(false)
    setSuccessFinished(false)

    try {
      await login(email.trim(), password)

      setPassword('')
      setShowPassword(false)
      setLoginSucceeded(true)
    } catch (error) {
      console.error('Login failed:', error)

      setError(
        error.message || 'Authentication failed.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  /* Session Verification */

  if (loading) {
    return (
      <main
        role="status"
        className="
          admin-glass-background
          flex min-h-dvh
          items-center justify-center
        "
      >

        <LoaderCircle
          size={26}
          strokeWidth={1.8}
          className="animate-spin text-secondary"
          aria-hidden="true"
        />

        <span className="sr-only">
          Verifying your session...
        </span>

      </main>
    )
  }

  /* Successful Manual Login */

  if (showSuccess) {
    return <LoginSuccess />
  }

  /* Existing Session or Completed Animation */

  if (
    user &&
    isAdmin &&
    !submitting &&
    (!loginSucceeded || successFinished)
  ) {
    return <Navigate to="/" replace />
  }

  /* Login Interface */

  return (
    <main
      className="
        admin-glass-background
        flex min-h-dvh flex-col
        items-center justify-center
        px-5 py-10
      "
    >

      {/* Brand */}

      <div
        className="
          motion-fade
          mb-6 flex items-center gap-3
        "
      >

        <div
          className="
            flex h-10 w-10
            items-center justify-center
            rounded-xl
            border border-white/15
            bg-white/10
            text-foreground shadow-panel
          "
        >

          <Layers
            size={21}
            strokeWidth={1.8}
            aria-hidden="true"
          />

        </div>

        <span
          className="
            text-lg font-extrabold
            tracking-tight
            text-foreground
          "
        >
          Portfolio Studio
        </span>

      </div>

      {/* Login Panel */}

      <section
        aria-labelledby="login-heading"
        className="
          motion-panel glass-panel
          w-full max-w-sm
          rounded-2xl
          p-6 sm:p-8
          shadow-dialog
        "
      >

        {/* Heading */}

        <div className="mb-7">

          <h1
            id="login-heading"
            className="
              text-2xl font-extrabold
              tracking-tight
              text-foreground
            "
          >
            Sign in
          </h1>

        </div>

        {/* Error Message */}

        {error && (
          <div
            role="alert"
            className="
              motion-fade
              mb-5 flex items-start gap-3
              rounded-control
              border border-danger/20
              bg-danger-light
              p-3 text-xs text-danger
            "
          >

            <AlertCircle
              size={17}
              strokeWidth={1.8}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />

            <span>{error}</span>

          </div>
        )}

        {/* Login Form */}

        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          className="space-y-5"
        >

          {/* Email Address */}

          <div>

            <label
              htmlFor="email"
              className="
                mb-2 block text-xs
                font-semibold text-secondary
              "
            >
              Email address
            </label>

            <div className="relative">

              <Mail
                size={16}
                strokeWidth={1.7}
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute left-3 top-1/2
                  -translate-y-1/2 text-muted
                "
              />

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Enter your email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
                disabled={submitting}
                className="
                  glass-input h-11 w-full
                  rounded-control
                  border border-border
                  pl-10 pr-3
                  text-base sm:text-sm
                  text-foreground
                  placeholder:text-muted/70
                  outline-none
                  transition-all duration-200
                  focus:border-info/60
                  focus:ring-2 focus:ring-info/15
                  disabled:opacity-50
                "
              />

            </div>

          </div>

          {/* Password */}

          <div>

            <label
              htmlFor="password"
              className="
                mb-2 block text-xs
                font-semibold text-secondary
              "
            >
              Password
            </label>

            <div className="relative">

              <Lock
                size={16}
                strokeWidth={1.7}
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute left-3 top-1/2
                  -translate-y-1/2 text-muted
                "
              />

              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="off"
                placeholder="Enter your password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                required
                disabled={submitting}
                className="
                  glass-input h-11 w-full
                  rounded-control
                  border border-border
                  pl-10 pr-11
                  text-base sm:text-sm
                  text-foreground
                  placeholder:text-muted/70
                  outline-none
                  transition-all duration-200
                  focus:border-info/60
                  focus:ring-2 focus:ring-info/15
                  disabled:opacity-50
                "
              />

              {/* Password Visibility */}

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
                className="
                  absolute right-2 top-1/2
                  flex h-8 w-8
                  -translate-y-1/2
                  items-center justify-center
                  rounded-control
                  text-muted
                  transition-colors duration-200
                  hover:bg-white/5
                  hover:text-foreground
                "
              >

                {showPassword ? (
                  <EyeOff
                    size={17}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                ) : (
                  <Eye
                    size={17}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                )}

              </button>

            </div>

          </div>

          {/* Sign In Button */}

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="
              flex h-11 w-full
              items-center justify-center gap-2
              rounded-control
              bg-primary px-4
              text-sm font-bold
              text-primary-foreground
              transition-all duration-200
              hover:bg-primary-hover
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >

            {submitting ? (

              <>

                <LoaderCircle
                  size={17}
                  className="animate-spin"
                  aria-hidden="true"
                />

                Signing in...

              </>

            ) : (

              <>

                Sign in

                <ArrowRight
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />

              </>

            )}

          </button>

        </form>

      </section>

    </main>
  )
}