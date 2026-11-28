import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { friendId } = body as { friendId?: string }
    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    const idx = workspace.friends.findIndex(f => f.id === friendId)
    if (idx === -1) {
      return NextResponse.json({ error: 'Friend not found.' }, { status: 404 })
    }

    workspace.friends[idx] = { ...workspace.friends[idx], nudged: true }
    writeDb(db)

    return NextResponse.json({
      friend: workspace.friends[idx],
      message: `Sent a study wave 👋 to ${workspace.friends[idx].name}!`,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to send wave.' }, { status: 400 })
  }
}
