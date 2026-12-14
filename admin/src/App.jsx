
import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './layouts/AdminLayout'
import Spinner from './components/ui/Spinner'

import Login from './pages/Login'

import { ROUTES } from './constants/routes'

// Lazy-loaded management pages

const Dashboard = lazy(
  () => import('./pages/Dashboard')
)

const Projects = lazy(
  () => import('./pages/projects/Projects')
)

const ProjectCreate = lazy(
  () => import('./pages/projects/ProjectCreate')
)

const ProjectEdit = lazy(
  () => import('./pages/projects/ProjectEdit')
)

const Certificates = lazy(
  () => import('./pages/Certificates')
)

const Resume = lazy(
  () => import('./pages/Resume')
)

const Analytics = lazy(
  () => import('./pages/Analytics')
)

const Settings = lazy(
  () => import('./pages/Settings')
)

export default function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <Spinner
            fullPage
            label="Loading workspace..."
          />
        }
      >
        <Routes>

          {/* Public Authentication */}

          <Route
            path={ROUTES.LOGIN}
            element={<Login />}
          />

          {/* Protected Administration */}

          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>

              <Route
                index
                element={<Dashboard />}
              />

              <Route
                path={ROUTES.PROJECTS}
                element={<Projects />}
              />

              <Route
                path={ROUTES.PROJECT_CREATE}
                element={<ProjectCreate />}
              />

              <Route
                path={ROUTES.PROJECT_EDIT}
                element={<ProjectEdit />}
              />

              <Route
                path={ROUTES.CERTIFICATES}
                element={<Certificates />}
              />

              <Route
                path={ROUTES.RESUME}
                element={<Resume />}
              />

              <Route
                path={ROUTES.ANALYTICS}
                element={<Analytics />}
              />

              <Route
                path={ROUTES.SETTINGS}
                element={<Settings />}
              />

            </Route>
          </Route>

          {/* Unknown Routes */}

          <Route
            path="*"
            element={
              <Navigate
                to={ROUTES.OVERVIEW}
                replace
              />
            }
          />

        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
