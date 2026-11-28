import { NextRequest, NextResponse } from 'next/server'
import { readDb, writeDb } from '@/lib/server-db'
import type { SessionCategory, SessionColor, StudySession } from '@/lib/types'

export async function GET(req: NextRequest) {
  const weekOffsetParam = req.nextUrl.searchParams.get('weekOffset')
  const weekOffset = Number.isFinite(Number(weekOffsetParam)) ? Number(weekOffsetParam) : 0
  const db = readDb()
  const sessions = db.sessions.filter(s => s.weekOffset === weekOffset)
  return NextResponse.json({ sessions })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      title,
      subtitle,
      category,
      color,
      weekOffset = 0,
      dayIndex = 4,
      timeSlot = '17:00',
      durationMinutes = 60,
      completed = false,
    } = body as Partial<StudySession>

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Session title is required.' }, { status: 400 })
    }

    const validCategory: SessionCategory = category === 'class' ? 'class' : 'study'
    const defaultColor: SessionColor = validCategory === 'class' ? 'class-indigo' : 'focus-emerald'

    const newSession: StudySession = {
      id: `ses-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: title.trim(),
      subtitle: (subtitle || `${durationMinutes}m`).trim(),
      category: validCategory,
      color: color || defaultColor,
      weekOffset: Number(weekOffset) || 0,
      dayIndex: Math.max(0, Math.min(6, Number(dayIndex) || 0)),
      timeSlot: (['09:00', '11:30', '14:00', '17:00'].includes(String(timeSlot))
        ? timeSlot
        : '17:00') as StudySession['timeSlot'],
      durationMinutes: Math.max(15, Math.min(360, Number(durationMinutes) || 60)),
      completed: Boolean(completed),
    }

    const db = readDb()
    db.sessions.push(newSession)
    if (newSession.completed) {
      db.todayFocusBonusMinutes += newSession.durationMinutes
    }
    writeDb(db)

    return NextResponse.json({ session: newSession }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create study session.' }, { status: 400 })
  }
}
