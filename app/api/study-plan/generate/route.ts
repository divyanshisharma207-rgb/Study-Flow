import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { subject = 'Database Systems', examDate = '2026-12-16', syllabusInput = '' } = body as {
      subject?: string
      examDate?: string
      syllabusInput?: string
    }

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    // Determine topics either from user input or from matching subject's unfinished syllabus topics
    const inputTopics = syllabusInput
      .split(/[\n,]+/)
      .map(s => s.trim())
      .filter(Boolean)

    const matchingSubj = workspace.subjects.find(
      s => s.name.toLowerCase() === subject.toLowerCase()
    )

    const topicsToSchedule =
      inputTopics.length > 0
        ? inputTopics
        : matchingSubj
        ? matchingSubj.topics.filter(t => !t.completed).map(t => t.title)
        : ['Core Concepts Review', 'Practice Problem Set', 'Past Paper Simulation']

    const finalTopics =
      topicsToSchedule.length > 0
        ? topicsToSchedule
        : ['Full Syllabus Revision', 'Mock Exam Practice']

    // Calculate days left from 2026-11-28
    const baseDate = new Date('2026-11-28')
    const targetDate = new Date(examDate || '2026-12-16')
    const daysLeft = Math.max(1, Math.round((targetDate.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24)))

    // Upsert exam countdown entry
    const existingExam = workspace.exams.find(e => e.subject.toLowerCase() === subject.toLowerCase())
    if (existingExam) {
      existingExam.examDate = examDate
      existingExam.daysLeft = daysLeft
      existingExam.examDateLabel = targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      existingExam.title = `Exam · ${existingExam.examDateLabel}`
    } else {
      const label = targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      workspace.exams.push({
        id: `exam-${Date.now()}`,
        subject,
        title: `Exam · ${label}`,
        examDate,
        examDateLabel: label,
        daysLeft,
        completedHours: 0,
        targetHours: finalTopics.length * 2,
      })
    }

    // Distribute topics across open slots in week 0 and week 1
    const slots: Array<'09:00' | '11:30' | '14:00' | '17:00'> = ['09:00', '11:30', '14:00', '17:00']
    let scheduledCount = 0

    for (const topicTitle of finalTopics) {
      let placed = false
      for (let w = 0; w <= 1 && !placed; w++) {
        const startDay = w === 0 ? 4 : 0
        for (let d = startDay; d <= 6 && !placed; d++) {
          for (const slot of slots) {
            const busy = workspace.sessions.some(
              s => s.weekOffset === w && s.dayIndex === d && s.timeSlot === slot
            )
            if (!busy) {
              workspace.sessions.push({
                id: `plan-${Date.now()}-${scheduledCount}`,
                title: `${subject}: ${topicTitle}`,
                subtitle: `Auto-Plan · 60m`,
                subject,
                category: 'exam',
                color: 'focus-emerald',
                weekOffset: w,
                dayIndex: d,
                timeSlot: slot,
                durationMinutes: 60,
                completed: false,
              })
              scheduledCount++
              placed = true
              break
            }
          }
        }
      }
    }

    writeDb(db)

    return NextResponse.json({
      scheduledCount,
      daysLeft,
      message: `Generated ${scheduledCount} study block(s) for ${subject} across ${daysLeft} days left!`,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to generate study plan.' }, { status: 400 })
  }
}
