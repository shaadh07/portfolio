import {
  LayoutDashboard,
  FolderKanban,
  Award,
  FileText,
  ChartNoAxesCombined,
  CalendarDays,
  NotebookPen,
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
    title: 'Planner',
    items: [
      {
        label: 'Calendar',
        path: ROUTES.CALENDAR,
        icon: CalendarDays,
      },
      {
        label: 'Notes',
        path: ROUTES.NOTES,
        icon: NotebookPen,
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