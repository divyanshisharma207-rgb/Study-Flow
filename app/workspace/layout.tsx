'use client'

import { usePathname } from 'next/navigation'
import StudyFlowApp, { type WorkspaceTab } from '@/components/studyflow-app'

const WORKSPACE_TABS_BY_PATH: Record<string, WorkspaceTab> = {
  '/workspace/timetable': 'calendar',
  '/workspace/tasks': 'tasks',
  '/workspace/syllabus': 'subjects',
  '/workspace/focus': 'focus',
  '/workspace/notes': 'notes',
  '/workspace/analytics': 'analytics',
  '/workspace/groups': 'groups',
}

export default function WorkspaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const pathname = usePathname().replace(/\/$/, '')
  const workspacePage = WORKSPACE_TABS_BY_PATH[pathname] ?? 'calendar'

  return (
    <>
      <StudyFlowApp workspacePage={workspacePage} showMarketing={false} />
      {children}
    </>
  )
}
