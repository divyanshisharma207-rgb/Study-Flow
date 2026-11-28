import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, subject, period = 'daily', targetHours = 3 } = body as {
      title?: string
      subject?: string
      period?: 'daily' | 'weekly'
      targetHours?: number
    }
    if (!title?.trim()) return NextResponse.json({ error: 'Goal title is required.' }, { status: 400 })

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    const goal = {
      id: `goal-${Date.now()}`,
      title: title.trim(),
      subject: (subject || 'DSA & Algorithms').trim(),
      period: period === 'weekly' ? ('weekly' as const) : ('daily' as const),
      currentHours: 0,
      targetHours: Math.max(0.5, Number(targetHours) || 2),
    }
    workspace.goals.push(goal)
    writeDb(db)
    return NextResponse.json({ goal, message: 'Study goal created!' }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create goal.' }, { status: 400 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, addHours = 0.5 } = body as { id: string; addHours?: number }
    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    const goal = workspace.goals.find(g => g.id === id)
    if (!goal) return NextResponse.json({ error: 'Goal not found.' }, { status: 404 })

    goal.currentHours = Number((goal.currentHours + addHours).toFixed(1))
    writeDb(db)
    return NextResponse.json({ goal, message: `Logged +${addHours}h toward "${goal.title}"` })
  } catch {
    return NextResponse.json({ error: 'Failed to update goal.' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')
  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)
  workspace.goals = workspace.goals.filter(g => g.id !== id)
  writeDb(db)
  return NextResponse.json({ message: 'Goal deleted.' })
}
