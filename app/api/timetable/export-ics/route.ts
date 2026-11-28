import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getWorkspaceForToken } from '@/lib/server-db'

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function toIcsDate(date: Date) {
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    '00Z'
  )
}

export async function GET() {
  const token = (await cookies()).get('studytrack_session')?.value
  const { workspace } = getWorkspaceForToken(token)

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Study-Track//Student Planner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ]

  for (const s of workspace.sessions) {
    const baseMonday = new Date(Date.UTC(2026, 10, 24))
    baseMonday.setUTCDate(baseMonday.getUTCDate() + s.weekOffset * 7 + s.dayIndex)
    const [hrStr, minStr] = s.timeSlot.split(':')
    baseMonday.setUTCHours(Number(hrStr), Number(minStr), 0, 0)

    const end = new Date(baseMonday.getTime() + s.durationMinutes * 60 * 1000)

    lines.push('BEGIN:VEVENT')
    lines.push(`UID:${s.id}@study-track.app`)
    lines.push(`DTSTAMP:${toIcsDate(new Date())}`)
    lines.push(`DTSTART:${toIcsDate(baseMonday)}`)
    lines.push(`DTEND:${toIcsDate(end)}`)
    lines.push(`SUMMARY:${s.title.replace(/[,;]/g, ' ')}`)
    lines.push(`DESCRIPTION:${(s.subtitle || 'Study-Track session').replace(/[,;]/g, ' ')}`)
    lines.push('END:VEVENT')
  }

  lines.push('END:VCALENDAR')

  return new NextResponse(lines.join('\r\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="study-track-timetable.ics"',
    },
  })
}
