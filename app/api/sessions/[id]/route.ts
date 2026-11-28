import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const body = await req.json()
    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)
    const idx = workspace.sessions.findIndex(s => s.id === id)

    if (idx === -1) {
      return NextResponse.json({ error: 'Session not found.' }, { status: 404 })
    }

    const existing = workspace.sessions[idx]
    const nextCompleted = typeof body.completed === 'boolean' ? body.completed : !existing.completed

    if (nextCompleted !== existing.completed) {
      workspace.todayFocusBonusMinutes = Math.max(
        0,
        workspace.todayFocusBonusMinutes + (nextCompleted ? existing.durationMinutes : -existing.durationMinutes)
      )
    }

    workspace.sessions[idx] = {
      ...existing,
      ...(body.title ? { title: String(body.title).trim() } : {}),
      ...(body.subtitle ? { subtitle: String(body.subtitle).trim() } : {}),
      completed: nextCompleted,
      inProgress: nextCompleted ? false : existing.inProgress,
    }

    writeDb(db)
    return NextResponse.json({ session: workspace.sessions[idx] })
  } catch {
    return NextResponse.json({ error: 'Failed to update session.' }, { status: 400 })
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)
  const idx = workspace.sessions.findIndex(s => s.id === id)

  if (idx === -1) {
    return NextResponse.json({ error: 'Session not found.' }, { status: 404 })
  }

  const [removed] = workspace.sessions.splice(idx, 1)
  if (removed.completed) {
    workspace.todayFocusBonusMinutes = Math.max(0, workspace.todayFocusBonusMinutes - removed.durationMinutes)
  }
  writeDb(db)

  return NextResponse.json({ deletedId: id })
}
