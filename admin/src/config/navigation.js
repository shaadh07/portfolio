
import {
  LayoutDashboard,
  FolderKanban,
  Award,
  FileText,
  ChartNoAxesCombined,
  Settings,
} from 'lucide-react'

import { ROUTES } from '../constants/routes'

export const navigation = [
  {
    title: 'Workspace',
    items: [
      {
        label: 'Overview',
        path: ROUTES.OVERVIEW,
        icon: LayoutDashboard,
        end: true,
      },
      {
        label: 'Projects',
        path: ROUTES.PROJECTS,
        icon: FolderKanban,
      },
      {
        label: 'Certificates',
        path: ROUTES.CERTIFICATES,
        icon: Award,
      },
      {
        label: 'Resume',
        path: ROUTES.RESUME,
        icon: FileText,
      },
      {
        label: 'Analytics',
        path: ROUTES.ANALYTICS,
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: 'Preferences',
    items: [
      {
        label: 'Settings',
        path: ROUTES.SETTINGS,
        icon: Settings,
      },
    ],
  },
]
