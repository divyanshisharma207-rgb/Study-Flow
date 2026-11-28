import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

function detectTimeOfDay(): 'Morning' | 'Afternoon' | 'Evening' | 'Night' {
  const hr = new Date().getHours()
  if (hr >= 5 && hr < 12) return 'Morning'
  if (hr >= 12 && hr < 17) return 'Afternoon'
  if (hr >= 17 && hr < 21) return 'Evening'
  return 'Night'
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { minutes = 25, subject = 'DSA & Algorithms', mode = 'pomodoro' } = body as {
      minutes?: number
      subject?: string
      mode?: 'pomodoro' | 'open' | 'manual'
    }

    const validMinutes = Math.max(1, Math.min(240, Math.round(Number(minutes) || 25)))
    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    workspace.todayFocusBonusMinutes += validMinutes

    workspace.studyLogs.unshift({
      id: `log-${Date.now()}`,
      subject,
      minutes: validMinutes,
      timeOfDay: detectTimeOfDay(),
      mode,
      createdAt: new Date().toISOString(),
    })

    // Update matching goals
    const hoursAdded = Number((validMinutes / 60).toFixed(2))
    for (const g of workspace.goals) {
      if (g.subject.toLowerCase() === subject.toLowerCase()) {
        g.currentHours = Number((g.currentHours + hoursAdded).toFixed(2))
      }
    }

    // Add completed block on today's column (Fri, dayIndex 4) if a slot is open
    const slots: Array<'09:00' | '11:30' | '14:00' | '17:00'> = ['17:00', '14:00', '11:30', '09:00']
    const openSlot = slots.find(
      slot => !workspace.sessions.some(s => s.weekOffset === 0 && s.dayIndex === 4 && s.timeSlot === slot)
    )

    if (openSlot) {
      workspace.sessions.push({
        id: `timer-${Date.now()}`,
        title: `Focus: ${subject}`,
        subtitle: `${mode === 'pomodoro' ? 'Pomodoro' : 'Focus Log'} · ${validMinutes}m`,
        subject,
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
      todayFocusMinutes: workspace.todayFocusBonusMinutes,
      message: `Logged ${validMinutes}m of focused study on ${subject}!`,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to log timer session.' }, { status: 400 })
  }
}
