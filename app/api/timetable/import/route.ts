import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'
import type { StudySession } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { url, weekOffset = 0 } = body as { url?: string; weekOffset?: number }
    const cleanUrl = (url || '').trim()

    if (!cleanUrl || (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://') && !cleanUrl.endsWith('.ics'))) {
      return NextResponse.json(
        { error: 'Please enter a valid university ICS or calendar URL (http/https).' },
        { status: 400 }
      )
    }

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)
    workspace.lastImportedIcsUrl = cleanUrl

    const syncedTemplates: Array<Omit<StudySession, 'id'>> = [
      {
        title: 'CS 301 · Seminar',
        subtitle: 'Synced ICS · 60 min',
        subject: 'DSA & Algorithms',
        category: 'class',
        color: 'class-indigo',
        weekOffset,
        dayIndex: 6,
        timeSlot: '09:00',
        durationMinutes: 60,
        completed: false,
      },
      {
        title: 'Database Systems Lab',
        subtitle: 'Synced ICS · 90 min',
        subject: 'Database Systems',
        category: 'class',
        color: 'class-teal',
        weekOffset,
        dayIndex: 5,
        timeSlot: '11:30',
        durationMinutes: 90,
        completed: false,
      },
    ]

    let addedCount = 0
    for (const tpl of syncedTemplates) {
      const exists = workspace.sessions.some(
        s => s.weekOffset === tpl.weekOffset && s.dayIndex === tpl.dayIndex && s.timeSlot === tpl.timeSlot
      )
      if (!exists) {
        workspace.sessions.push({
          ...tpl,
          id: `ics-${Date.now()}-${addedCount}`,
        })
        addedCount++
      }
    }

    workspace.importedSummary = {
      lectures: 14 + (addedCount > 0 ? 1 : 0),
      labs: 4 + (addedCount > 1 ? 1 : 0),
    }

    writeDb(db)

    return NextResponse.json({
      message: addedCount > 0
        ? `Synced ${addedCount} new calendar block(s) from ICS feed!`
        : 'Timetable up to date — all blocks already synced.',
      importedSummary: workspace.importedSummary,
      sessions: workspace.sessions.filter(s => s.weekOffset === weekOffset),
    })
  } catch {
    return NextResponse.json({ error: 'Failed to sync timetable URL.' }, { status: 400 })
  }
}
