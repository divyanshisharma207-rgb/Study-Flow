import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

function parseDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setHours(0, 0, 0, 0)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const examDate = typeof body.examDate === 'string' ? body.examDate : ''
    const targetHours = Number(body.targetHours)
    const reminderEnabled = body.reminderEnabled !== false
    const reminderDays = Array.isArray(body.reminderDays)
      ? [...new Set(body.reminderDays.map(Number).filter((day: number) => Number.isInteger(day) && day >= 0 && day <= 30))]
      : [7, 3, 1]

    const date = parseDate(examDate)
    if (!subject || subject.length > 100) {
      return NextResponse.json({ error: 'Enter an exam subject or name.' }, { status: 400 })
    }
    if (!date) {
      return NextResponse.json({ error: 'Enter a valid exam date.' }, { status: 400 })
    }
    if (!Number.isFinite(targetHours) || targetHours < 1 || targetHours > 500) {
      return NextResponse.json({ error: 'Enter study hours between 1 and 500.' }, { status: 400 })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const daysLeft = Math.ceil((date.getTime() - today.getTime()) / 86_400_000)
    if (daysLeft < 0) {
      return NextResponse.json({ error: 'Exam date must be today or later.' }, { status: 400 })
    }

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)
    const examDateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const exam = {
      id: `exam-${Date.now()}`,
      subject,
      title: title || `Exam · ${examDateLabel}`,
      examDate,
      examDateLabel,
      daysLeft,
      completedHours: 0,
      targetHours: Math.round(targetHours * 10) / 10,
      reminderDays,
      reminderEnabled,
    }
    workspace.exams.unshift(exam)
    writeDb(db)
    return NextResponse.json({ exam, message: `Exam added: ${subject} on ${examDateLabel}.` }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to add exam.' }, { status: 400 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { examId = 'exam-1', addHours = 1 } = body as { examId?: string; addHours?: number }
    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    const idx = workspace.exams.findIndex(e => e.id === examId)
    if (idx === -1) {
      return NextResponse.json({ error: 'Exam not found.' }, { status: 404 })
    }

    const exam = workspace.exams[idx]
    const nextHours = Math.min(exam.targetHours, Number((exam.completedHours + addHours).toFixed(1)))
    workspace.exams[idx] = { ...exam, completedHours: nextHours }
    workspace.todayFocusBonusMinutes += Math.round(addHours * 60)
    writeDb(db)

    return NextResponse.json({
      exam: workspace.exams[idx],
      todayFocusMinutes: workspace.todayFocusBonusMinutes,
      message: `Added +${addHours}h prep to ${exam.subject}.`,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to update exam progress.' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const examId = req.nextUrl.searchParams.get('examId')
  if (!examId) {
    return NextResponse.json({ error: 'Exam id is required.' }, { status: 400 })
  }
  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)
  const before = workspace.exams.length
  workspace.exams = workspace.exams.filter(exam => exam.id !== examId)
  if (workspace.exams.length === before) {
    return NextResponse.json({ error: 'Exam not found.' }, { status: 404 })
  }
  writeDb(db)
  return NextResponse.json({ message: 'Exam removed.' })
}
