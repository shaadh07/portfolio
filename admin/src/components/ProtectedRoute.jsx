
import { Navigate, Outlet } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import useAuth from '../hooks/useAuth'

export default function ProtectedRoute() {
  const { user, isAdmin, loading } = useAuth()

  if (loading) {
    return (
      <main
        role="status"
        className="flex min-h-screen flex-col items-center justify-center gap-4 admin-glass-background"
      >
        <LoaderCircle
          size={28}
          className="animate-spin text-neutral-900"
          aria-hidden="true"
        />

        <p className="text-sm text-neutral-500">
          Verifying your session...
        </p>
      </main>
    )
  }

  if (!user || !isAdmin) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
