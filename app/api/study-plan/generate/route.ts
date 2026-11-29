import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

const TIME_SLOTS: Array<'09:00' | '11:30' | '14:00' | '17:00'> = [
  '09:00',
  '11:30',
  '14:00',
  '17:00',
]

function parseDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null
  }
  date.setHours(0, 0, 0, 0)
  return date
}

function dateDifferenceInDays(start: Date, end: Date) {
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate())
  return Math.round((endUtc - startUtc) / 86_400_000)
}

function getWeekPosition(date: Date, today: Date) {
  const todayMonday = new Date(today)
  todayMonday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  const dateMonday = new Date(date)
  dateMonday.setDate(date.getDate() - ((date.getDay() + 6) % 7))

  return {
    weekOffset: Math.floor(dateDifferenceInDays(todayMonday, dateMonday) / 7),
    dayIndex: (date.getDay() + 6) % 7,
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      subject,
      examDate,
      syllabusInput = '',
      studyHoursPerDay = 2,
    } = body as {
      subject?: string
      examDate?: string
      syllabusInput?: string
      studyHoursPerDay?: number
    }

    const normalizedSubject = typeof subject === 'string' ? subject.trim() : ''
    const normalizedExamDate = typeof examDate === 'string' ? examDate : ''
    const exam = parseDateInput(normalizedExamDate)
    if (!normalizedSubject || normalizedSubject.length > 100) {
      return NextResponse.json({ error: 'Enter a subject name (up to 100 characters).' }, { status: 400 })
    }
    if (!exam) {
      return NextResponse.json({ error: 'Enter a valid exam date.' }, { status: 400 })
    }
    if (!Number.isInteger(studyHoursPerDay) || studyHoursPerDay < 1 || studyHoursPerDay > 4) {
      return NextResponse.json({ error: 'Choose between 1 and 4 study hours per day.' }, { status: 400 })
    }
    if (typeof syllabusInput !== 'string' || syllabusInput.length > 4000) {
      return NextResponse.json({ error: 'Syllabus must be 4,000 characters or fewer.' }, { status: 400 })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const daysLeft = dateDifferenceInDays(today, exam)
    if (daysLeft < 0) {
      return NextResponse.json({ error: 'Exam date must be today or later.' }, { status: 400 })
    }
    if (daysLeft > 365) {
      return NextResponse.json(
        { error: 'Choose an exam date within the next 365 days.' },
        { status: 400 }
      )
    }

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    const inputTopics = syllabusInput
      .split(/[\n,]+/)
      .map(s => s.trim())
      .filter(Boolean)
    const uniqueInputTopics = inputTopics.filter(
      (topic, index) => inputTopics.findIndex(item => item.toLowerCase() === topic.toLowerCase()) === index
    )

    const matchingSubj = workspace.subjects.find(
      s => s.name.toLowerCase() === normalizedSubject.toLowerCase()
    )

    const finalTopics =
      uniqueInputTopics.length > 0
        ? uniqueInputTopics
        : matchingSubj?.topics.filter(topic => !topic.completed).map(topic => topic.title) ?? []
    if (finalTopics.length === 0) {
      return NextResponse.json(
        { error: 'Add syllabus topics or track unfinished topics for this subject first.' },
        { status: 400 }
      )
    }
    if (finalTopics.length > 60) {
      return NextResponse.json({ error: 'Enter no more than 60 syllabus topics.' }, { status: 400 })
    }

    const replacedPlanSessions = workspace.sessions.filter(
      session =>
        session.category === 'exam' &&
        session.subject?.toLowerCase() === normalizedSubject.toLowerCase() &&
        session.subtitle.startsWith('Auto-Plan ·')
    )
    const replacedIds = new Set(replacedPlanSessions.map(session => session.id))
    const existingSessions = workspace.sessions.filter(session => !replacedIds.has(session.id))
    const daysToSchedule = Math.max(1, daysLeft)
    const studyDays = Array.from({ length: daysToSchedule }, (_, index) => {
      const date = new Date(today)
      date.setDate(today.getDate() + index)
      const { weekOffset, dayIndex } = getWeekPosition(date, today)
      const busySlots = new Set(
        existingSessions
          .filter(session => session.weekOffset === weekOffset && session.dayIndex === dayIndex)
          .map(session => session.timeSlot)
      )
      const openSlots = TIME_SLOTS.filter(slot => !busySlots.has(slot)).slice(0, studyHoursPerDay)
      return { date, weekOffset, dayIndex, openSlots, assigned: 0 }
    }).filter(day => day.openSlots.length > 0)

    const availableSessions = studyDays.reduce((total, day) => total + day.openSlots.length, 0)
    if (availableSessions < finalTopics.length) {
      return NextResponse.json(
        {
          error: `There is room for ${availableSessions} study session(s) before this exam, but your syllabus needs ${finalTopics.length}. Add more hours per day, move the exam date, or clear calendar conflicts.`,
        },
        { status: 409 }
      )
    }

    const plannedSessions = finalTopics.map((topicTitle, index) => {
      const dayIndex = studyDays.reduce((bestIndex, day, candidateIndex) => {
        const bestDay = studyDays[bestIndex]
        if (day.assigned >= day.openSlots.length) return bestIndex
        if (bestDay.assigned >= bestDay.openSlots.length || day.assigned < bestDay.assigned) {
          return candidateIndex
        }
        return bestIndex
      }, 0)
      const day = studyDays[dayIndex]
      const timeSlot = day.openSlots[day.assigned]
      day.assigned += 1
      const { weekOffset, dayIndex: weekdayIndex } = getWeekPosition(day.date, today)

      return {
        id: `plan-${Date.now()}-${index}`,
        title: `${normalizedSubject}: ${topicTitle}`,
        subtitle: 'Auto-Plan · 60m',
        subject: normalizedSubject,
        category: 'exam' as const,
        color: 'focus-emerald' as const,
        weekOffset,
        dayIndex: weekdayIndex,
        timeSlot,
        durationMinutes: 60,
        completed: false,
        date: `${day.date.getFullYear()}-${String(day.date.getMonth() + 1).padStart(2, '0')}-${String(day.date.getDate()).padStart(2, '0')}`,
      }
    })

    const existingExam = workspace.exams.find(
      examGoal => examGoal.subject.toLowerCase() === normalizedSubject.toLowerCase()
    )
    if (existingExam) {
      existingExam.examDate = normalizedExamDate
      existingExam.daysLeft = daysLeft
      existingExam.examDateLabel = exam.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      existingExam.title = `Exam · ${existingExam.examDateLabel}`
      existingExam.targetHours = finalTopics.length
      existingExam.reminderDays ??= [7, 3, 1]
      existingExam.reminderEnabled ??= true
    } else {
      const label = exam.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      workspace.exams.push({
        id: `exam-${Date.now()}`,
        subject: normalizedSubject,
        title: `Exam · ${label}`,
        examDate: normalizedExamDate,
        examDateLabel: label,
        daysLeft,
        completedHours: 0,
        targetHours: finalTopics.length,
        reminderDays: [7, 3, 1],
        reminderEnabled: true,
      })
    }

    workspace.sessions = existingSessions.concat(
      plannedSessions.map(({ date: _date, ...session }) => session)
    )

    writeDb(db)

    const firstSession = plannedSessions[0]
    const plannedStudyDays = new Set(plannedSessions.map(session => session.date)).size
    return NextResponse.json({
      scheduledCount: plannedSessions.length,
      daysLeft,
      studyDays: plannedStudyDays,
      firstWeekOffset: firstSession.weekOffset,
      message: `Built ${plannedSessions.length} one-hour study session(s) for ${normalizedSubject}, paced at up to ${studyHoursPerDay} hour(s) a day before the exam.`,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to generate study plan.' }, { status: 400 })
  }
}
