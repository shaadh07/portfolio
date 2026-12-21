import {
  lazy,
  Suspense,
} from 'react'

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

/* ========================================
   LAZY-LOADED PAGES
======================================== */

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

const Calendar = lazy(
  () => import('./pages/Calendar')
)

const Notes = lazy(
  () => import('./pages/Notes')
)

const Settings = lazy(
  () => import('./pages/Settings')
)

/* ========================================
   APPLICATION ROUTES
======================================== */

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

              {/* Overview */}

              <Route
                index
                element={<Dashboard />}
              />

              {/* Projects */}

              <Route
                path={ROUTES.PROJECTS}
                element={<Projects />}
              />

              {/* Create Project */}

              <Route
                path={ROUTES.PROJECT_CREATE}
                element={<ProjectCreate />}
              />

              {/* Edit Project */}

              <Route
                path={ROUTES.PROJECT_EDIT}
                element={<ProjectEdit />}
              />

              {/* Certificates */}

              <Route
                path={ROUTES.CERTIFICATES}
                element={<Certificates />}
              />

              {/* Resume */}

              <Route
                path={ROUTES.RESUME}
                element={<Resume />}
              />

              {/* Analytics */}

              <Route
                path={ROUTES.ANALYTICS}
                element={<Analytics />}
              />

              {/* Calendar */}

              <Route
                path={ROUTES.CALENDAR}
                element={<Calendar />}
              />

              {/* Notes */}

              <Route
                path={ROUTES.NOTES}
                element={<Notes />}
              />

              {/* Settings */}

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