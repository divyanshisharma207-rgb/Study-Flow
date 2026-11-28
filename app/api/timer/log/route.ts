import { NextRequest, NextResponse } from 'next/server'
import { readDb, writeDb } from '@/lib/server-db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { minutes = 25, subject = 'Algorithms', mode = 'pomodoro' } = body as {
      minutes?: number
      subject?: string
      mode?: 'pomodoro' | 'open'
    }

    const validMinutes = Math.max(1, Math.min(240, Math.round(Number(minutes) || 25)))
    const db = readDb()
    db.todayFocusBonusMinutes += validMinutes

    // Also add a completed study block on today's column (Fri, dayIndex 4) if a slot is open
    const slots: Array<'09:00' | '11:30' | '14:00' | '17:00'> = ['17:00', '14:00', '11:30', '09:00']
    const openSlot = slots.find(
      slot => !db.sessions.some(s => s.weekOffset === 0 && s.dayIndex === 4 && s.timeSlot === slot)
    )

    if (openSlot) {
      db.sessions.push({
        id: `timer-${Date.now()}`,
        title: `Focus: ${subject}`,
        subtitle: `${mode === 'pomodoro' ? 'Pomodoro' : 'Stopwatch'} · ${validMinutes}m`,
        category: 'study',
        color: 'focus-purple',
        weekOffset: 0,
        dayIndex: 4,
        timeSlot: openSlot,
        durationMinutes: validMinutes,
        completed: true,
      })
    }

    writeDb(db)

    return NextResponse.json({
      todayFocusMinutes: db.todayFocusBonusMinutes,
      message: `Logged ${validMinutes}m of focused study on ${subject}!`,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to log timer session.' }, { status: 400 })
  }
}
