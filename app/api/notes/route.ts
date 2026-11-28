import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { subject, title, content } = body as { subject?: string; title?: string; content?: string }
    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json({ error: 'Note title and content are required.' }, { status: 400 })
    }

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    const note = {
      id: `note-${Date.now()}`,
      subject: (subject || 'DSA & Algorithms').trim(),
      title: title.trim(),
      content: content.trim(),
      updatedAt: new Date().toISOString(),
    }
    workspace.notes.unshift(note)
    writeDb(db)
    return NextResponse.json({ note, message: 'Note saved!' }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to save note.' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')
  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)
  workspace.notes = workspace.notes.filter(n => n.id !== id)
  writeDb(db)
  return NextResponse.json({ message: 'Note deleted.' })
}
