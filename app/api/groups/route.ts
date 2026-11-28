import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getUserFromToken, getWorkspaceForToken, writeDb } from '@/lib/server-db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)
    const user = getUserFromToken(token)
    const author = user?.name || 'You'

    if (body.type === 'group-task') {
      const { title, assignee = author, dueDate = '2026-12-03' } = body as {
        title?: string
        assignee?: string
        dueDate?: string
      }
      if (!title?.trim()) return NextResponse.json({ error: 'Task title required.' }, { status: 400 })
      const task = {
        id: `gt-${Date.now()}`,
        title: title.trim(),
        assignee: assignee.trim(),
        dueDate,
        done: false,
      }
      workspace.groupTasks.unshift(task)
      writeDb(db)
      return NextResponse.json({ task, message: 'Shared group task added!' }, { status: 201 })
    }

    if (body.type === 'group-note') {
      const { title, content } = body as { title?: string; content?: string }
      if (!title?.trim() || !content?.trim()) {
        return NextResponse.json({ error: 'Title and note content required.' }, { status: 400 })
      }
      const note = {
        id: `gn-${Date.now()}`,
        author,
        title: title.trim(),
        content: content.trim(),
        createdAt: new Date().toISOString(),
      }
      workspace.groupNotes.unshift(note)
      writeDb(db)
      return NextResponse.json({ note, message: 'Shared group note posted!' }, { status: 201 })
    }

    if (body.type === 'resource') {
      const { subject = 'Database Systems', title, kind = 'link', url = '#', fileName } = body as {
        subject?: string
        title?: string
        kind?: 'link' | 'pdf'
        url?: string
        fileName?: string
      }
      if (!title?.trim()) return NextResponse.json({ error: 'Resource title required.' }, { status: 400 })
      const resItem = {
        id: `res-${Date.now()}`,
        subject,
        title: title.trim(),
        kind: kind === 'pdf' ? ('pdf' as const) : ('link' as const),
        url: url.trim() || '#',
        fileName,
        uploadedBy: author,
        createdAt: new Date().toISOString(),
      }
      workspace.resources.unshift(resItem)
      writeDb(db)
      return NextResponse.json({ resource: resItem, message: 'Resource shared with study group!' }, { status: 201 })
    }

    if (body.type === 'group-deadline') {
      const { groupName = 'Study Squad', title, date = '2026-12-04' } = body as {
        groupName?: string
        title?: string
        date?: string
      }
      if (!title?.trim()) return NextResponse.json({ error: 'Deadline title required.' }, { status: 400 })
      const d = new Date(date)
      const jsDay = d.getDay() // 0=Sun..6=Sat
      const dayIndex = jsDay === 0 ? 6 : jsDay - 1
      const deadline = {
        id: `gd-${Date.now()}`,
        groupName: groupName.trim(),
        title: title.trim(),
        date,
        dayIndex,
      }
      workspace.groupDeadlines.push(deadline)
      writeDb(db)
      return NextResponse.json({ deadline, message: 'Group project deadline added to shared calendar!' }, { status: 201 })
    }

    return NextResponse.json({ error: 'Unknown group action.' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Failed to update study group.' }, { status: 400 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id } = body as { id: string }
    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)
    const task = workspace.groupTasks.find(t => t.id === id)
    if (!task) return NextResponse.json({ error: 'Group task not found.' }, { status: 404 })
    task.done = !task.done
    writeDb(db)
    return NextResponse.json({ task, message: 'Group task updated!' })
  } catch {
    return NextResponse.json({ error: 'Failed to update group task.' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const kind = req.nextUrl.searchParams.get('kind')
  const id = req.nextUrl.searchParams.get('id')
  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)

  if (kind === 'group-task') workspace.groupTasks = workspace.groupTasks.filter(t => t.id !== id)
  if (kind === 'resource') workspace.resources = workspace.resources.filter(r => r.id !== id)
  if (kind === 'group-deadline') workspace.groupDeadlines = workspace.groupDeadlines.filter(d => d.id !== id)
  writeDb(db)
  return NextResponse.json({ message: 'Removed.' })
}
