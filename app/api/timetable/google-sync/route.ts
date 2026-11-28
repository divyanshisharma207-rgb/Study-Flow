import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'
import type { StudySession } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { calendarEmail = 'student@gmail.com', weekOffset = 0 } = body as {
      calendarEmail?: string
      weekOffset?: number
    }

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    const googleEvents: Array<Omit<StudySession, 'id'>> = [
      {
        title: 'Google Cal · Project Standup',
        subtitle: `${calendarEmail} · 45m`,
        subject: 'Web Engineering',
        category: 'study',
        color: 'focus-blue',
        weekOffset,
        dayIndex: 2,
        timeSlot: '17:00',
        durationMinutes: 45,
        completed: false,
      },
      {
        title: 'Google Cal · TA Review',
        subtitle: `${calendarEmail} · 60m`,
        subject: 'DSA & Algorithms',
        category: 'class',
        color: 'class-indigo',
        weekOffset,
        dayIndex: 6,
        timeSlot: '14:00',
        durationMinutes: 60,
        completed: false,
      },
    ]

    let added = 0
    for (const ev of googleEvents) {
      const exists = workspace.sessions.some(
        s => s.weekOffset === ev.weekOffset && s.dayIndex === ev.dayIndex && s.timeSlot === ev.timeSlot
      )
      if (!exists) {
        workspace.sessions.push({
          ...ev,
          id: `gcal-${Date.now()}-${added}`,
        })
        added++
      }
    }

    writeDb(db)

    return NextResponse.json({
      added,
      message:
        added > 0
          ? `Synced ${added} event(s) from Google Calendar (${calendarEmail})!`
          : `Google Calendar (${calendarEmail}) is already up to date.`,
    })
  } catch {
    return NextResponse.json({ error: 'Google Calendar sync failed.' }, { status: 400 })
  }
}
