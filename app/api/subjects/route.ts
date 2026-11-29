import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

function addDaysIso(baseIso: string, days: number): string {
  const d = new Date(baseIso)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    if (body.action === 'add-topic') {
      const { subjectId, title } = body as { subjectId: string; title: string }
      if (!title?.trim()) return NextResponse.json({ error: 'Topic title required.' }, { status: 400 })
      const subj = workspace.subjects.find(s => s.id === subjectId)
      if (!subj) return NextResponse.json({ error: 'Subject not found.' }, { status: 404 })

      subj.topics.push({
        id: `top-${Date.now()}`,
        title: title.trim(),
        completed: false,
        nextReviewAt: '2026-11-29',
        intervalDays: 1,
      })
      writeDb(db)
      return NextResponse.json({ subject: subj, message: 'Syllabus topic added!' }, { status: 201 })
    }

    const { name, color = '#4f46e5' } = body as { name?: string; color?: string }
    if (!name?.trim()) return NextResponse.json({ error: 'Subject name required.' }, { status: 400 })

    const newSubj = {
      id: `sub-${Date.now()}`,
      name: name.trim(),
      color,
      topics: [
        { id: `top-${Date.now()}-1`, title: 'Unit 1: Core Foundations', completed: false, nextReviewAt: '2026-11-29', intervalDays: 1 },
      ],
    }
    workspace.subjects.push(newSubj)
    writeDb(db)
    return NextResponse.json({ subject: newSubj, message: `Added subject ${newSubj.name}!` }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to process subject.' }, { status: 400 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { subjectId, topicId, action } = body as {
      subjectId: string
      topicId: string
      action?: 'toggle' | 'review' | 'mark-weak'
    }

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)
    const subj = workspace.subjects.find(s => s.id === subjectId)
    if (!subj) return NextResponse.json({ error: 'Subject not found.' }, { status: 404 })
    const topic = subj.topics.find(t => t.id === topicId)
    if (!topic) return NextResponse.json({ error: 'Topic not found.' }, { status: 404 })

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    if (action === 'mark-weak') {
      topic.needsRevision = !topic.needsRevision
      topic.completed = false
      topic.intervalDays = topic.needsRevision ? 1 : topic.intervalDays
      topic.nextReviewAt = addDaysIso(todayIso, topic.needsRevision ? 1 : topic.intervalDays || 3)
      writeDb(db)
      return NextResponse.json({
        topic,
        message: topic.needsRevision
          ? `Marked "${topic.title}" for revision. It will appear in today's priority list.`
          : `Removed weak-topic flag from "${topic.title}".`,
      })
    }
    if (action === 'review') {
      const nextInterval = topic.intervalDays ? Math.min(30, topic.intervalDays * 2 + 1) : 3
      topic.lastStudiedAt = todayIso
      topic.intervalDays = nextInterval
      topic.nextReviewAt = addDaysIso(todayIso, nextInterval)
      topic.completed = true
      writeDb(db)
      return NextResponse.json({
        topic,
        message: `Reviewed "${topic.title}" — next spaced repetition in ${nextInterval} days (${topic.nextReviewAt}).`,
      })
    }

    topic.completed = !topic.completed
    if (topic.completed) {
      topic.lastStudiedAt = todayIso
      topic.intervalDays = topic.intervalDays || 1
      topic.nextReviewAt = addDaysIso(todayIso, topic.intervalDays)
    }
    writeDb(db)
    return NextResponse.json({ topic, message: 'Syllabus progress updated!' })
  } catch {
    return NextResponse.json({ error: 'Failed to update syllabus.' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const subjectId = req.nextUrl.searchParams.get('subjectId')
  const topicId = req.nextUrl.searchParams.get('topicId')
  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)

  if (subjectId && topicId) {
    const subj = workspace.subjects.find(s => s.id === subjectId)
    if (subj) subj.topics = subj.topics.filter(t => t.id !== topicId)
  } else if (subjectId) {
    workspace.subjects = workspace.subjects.filter(s => s.id !== subjectId)
  }
  writeDb(db)
  return NextResponse.json({ message: 'Removed.' })
}
