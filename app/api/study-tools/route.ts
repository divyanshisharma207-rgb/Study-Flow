import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'
import type {
  DoubtItem,
  GradeEntry,
  MockQuestion,
  MockTestAttempt,
  MockTopicScore,
  RevisionSheet,
} from '@/lib/types'

function text(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null
  const result = value.trim()
  return result && result.length <= maxLength ? result : null
}

function todayIso() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function addDays(date: string, days: number) {
  const next = new Date(`${date}T12:00:00`)
  next.setDate(next.getDate() + days)
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 })
  }

  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)
  const hasSubject = (subject: string) => workspace.subjects.some(item => item.name === subject)

  if (body.action === 'add-question') {
    const subject = text(body.subject, 100)
    const topic = text(body.topic, 120)
    const prompt = text(body.prompt, 500)
    const rawOptions: unknown[] = Array.isArray(body.options) ? body.options : []
    const options = rawOptions
      .map(option => text(option, 200))
      .filter((option): option is string => option !== null)
    const correctIndex = Number(body.correctIndex)

    if (
      !subject ||
      !hasSubject(subject) ||
      !topic ||
      !prompt ||
      rawOptions.length !== 4 ||
      options.length !== 4 ||
      !Number.isInteger(correctIndex) ||
      correctIndex < 0 ||
      correctIndex > 3
    ) {
      return NextResponse.json(
        { error: 'Add a subject, topic, question, four options and the correct answer.' },
        { status: 400 }
      )
    }

    const question: MockQuestion = {
      id: randomUUID(),
      subject,
      topic,
      prompt,
      options,
      correctIndex,
      createdAt: new Date().toISOString(),
    }
    workspace.mockQuestions.unshift(question)
    writeDb(db)
    return NextResponse.json({ question, message: 'Question added to your bank.' }, { status: 201 })
  }

  if (body.action === 'submit-test') {
    const subject = text(body.subject, 100)
    const ids = Array.isArray(body.questionIds)
      ? body.questionIds.filter((id): id is string => typeof id === 'string')
      : []
    const answers =
      body.answers && typeof body.answers === 'object'
        ? (body.answers as Record<string, unknown>)
        : {}

    if (!subject || ids.length === 0 || ids.length > 50 || new Set(ids).size !== ids.length) {
      return NextResponse.json({ error: 'Select at least one valid mock test question.' }, { status: 400 })
    }

    const questions = ids
      .map(id => workspace.mockQuestions.find(question => question.id === id))
      .filter((question): question is MockQuestion => question !== undefined)
    if (
      !hasSubject(subject) ||
      questions.some(question => question.subject !== subject) ||
      questions.length !== ids.length
    ) {
      return NextResponse.json({ error: 'Some selected questions are unavailable.' }, { status: 400 })
    }

    const topicTotals = new Map<string, { correct: number; total: number }>()
    let correctAnswers = 0

    for (const question of questions) {
      const answer = Number(answers[question.id])
      const correct = Number.isInteger(answer) && answer === question.correctIndex
      if (correct) correctAnswers += 1
      const topicTotal = topicTotals.get(question.topic) || { correct: 0, total: 0 }
      topicTotal.total += 1
      if (correct) topicTotal.correct += 1
      topicTotals.set(question.topic, topicTotal)
    }

    const topicScores: MockTopicScore[] = [...topicTotals.entries()].map(([topic, score]) => ({
      topic,
      correct: score.correct,
      total: score.total,
      percentage: Math.round((score.correct / score.total) * 100),
    }))
    const durationSeconds = Number(body.durationSeconds)
    if (!Number.isFinite(durationSeconds) || durationSeconds < 0 || durationSeconds > 86_400) {
      return NextResponse.json({ error: 'Test duration is invalid.' }, { status: 400 })
    }

    const weakTopics = topicScores.filter(score => score.percentage < 70).map(score => score.topic)
    const subjectItem = workspace.subjects.find(item => item.name === subject)
    const completedDate = todayIso()
    const reviewDate = addDays(completedDate, 1)

    if (subjectItem) {
      for (const score of topicScores) {
        let topic = subjectItem.topics.find(
          item => item.title.toLocaleLowerCase() === score.topic.toLocaleLowerCase()
        )
        if (!topic) {
          topic = {
            id: `top-${randomUUID()}`,
            title: score.topic,
            completed: false,
          }
          subjectItem.topics.push(topic)
        }
        topic.latestQuizScore = score.percentage
        topic.lastStudiedAt = completedDate
        if (score.percentage < 70) {
          topic.intervalDays = 1
          topic.nextReviewAt = reviewDate
        }
      }
    }

    const attempt: MockTestAttempt = {
      id: randomUUID(),
      subject,
      questionCount: questions.length,
      correctAnswers,
      scorePercent: Math.round((correctAnswers / questions.length) * 100),
      durationSeconds: Math.round(durationSeconds),
      topicScores,
      weakTopics,
      createdAt: new Date().toISOString(),
    }
    workspace.mockTestAttempts.unshift(attempt)
    writeDb(db)
    return NextResponse.json({ attempt, message: 'Mock test score saved.' }, { status: 201 })
  }

  if (body.action === 'save-revision') {
    const subject = text(body.subject, 100)
    const content = text(body.content, 6000)
    if (!subject || !hasSubject(subject) || !content) {
      return NextResponse.json({ error: 'Subject and revision notes are required.' }, { status: 400 })
    }

    const sheet: RevisionSheet = {
      id: workspace.revisionSheets.find(item => item.subject === subject)?.id || randomUUID(),
      subject,
      content,
      updatedAt: new Date().toISOString(),
    }
    workspace.revisionSheets = [
      sheet,
      ...workspace.revisionSheets.filter(item => item.subject !== subject),
    ]
    writeDb(db)
    return NextResponse.json({ sheet, message: 'Quick revision sheet saved.' })
  }

  if (body.action === 'add-doubt') {
    const subject = text(body.subject, 100)
    const topic = text(body.topic, 120) || 'General'
    const question = text(body.question, 500)
    if (!subject || !hasSubject(subject) || !question) {
      return NextResponse.json({ error: 'Subject and doubt are required.' }, { status: 400 })
    }

    const doubt: DoubtItem = {
      id: randomUUID(),
      subject,
      topic,
      question,
      resolved: false,
      createdAt: new Date().toISOString(),
    }
    workspace.doubts.unshift(doubt)
    writeDb(db)
    return NextResponse.json({ doubt, message: 'Doubt added to your list.' }, { status: 201 })
  }

  if (body.action === 'resolve-doubt') {
    const doubtId = text(body.doubtId, 100)
    if (!doubtId || typeof body.resolved !== 'boolean') {
      return NextResponse.json({ error: 'A doubt and resolution state are required.' }, { status: 400 })
    }
    const doubt = workspace.doubts.find(item => item.id === doubtId)
    if (!doubt) return NextResponse.json({ error: 'Doubt not found.' }, { status: 404 })
    doubt.resolved = body.resolved
    writeDb(db)
    return NextResponse.json({ doubt, message: doubt.resolved ? 'Doubt resolved.' : 'Doubt reopened.' })
  }

  if (body.action === 'save-grade') {
    const subject = text(body.subject, 100)
    const marks = Number(body.marks)
    const maxMarks = Number(body.maxMarks)
    const credits = Number(body.credits)
    if (
      !subject ||
      !hasSubject(subject) ||
      !Number.isFinite(marks) ||
      !Number.isFinite(maxMarks) ||
      !Number.isFinite(credits) ||
      marks < 0 ||
      maxMarks <= 0 ||
      marks > maxMarks ||
      credits <= 0 ||
      credits > 30
    ) {
      return NextResponse.json(
        { error: 'Enter valid marks, maximum marks and credits.' },
        { status: 400 }
      )
    }

    const entry: GradeEntry = {
      id: workspace.gradeEntries.find(item => item.subject === subject)?.id || randomUUID(),
      subject,
      marks,
      maxMarks,
      credits,
      updatedAt: new Date().toISOString(),
    }
    workspace.gradeEntries = [
      entry,
      ...workspace.gradeEntries.filter(item => item.subject !== subject),
    ]
    writeDb(db)
    return NextResponse.json({ entry, message: 'Marks saved.' })
  }

  return NextResponse.json({ error: 'Unknown study tool action.' }, { status: 400 })
}

export async function DELETE(req: NextRequest) {
  const type = req.nextUrl.searchParams.get('type')
  const id = req.nextUrl.searchParams.get('id')
  if (!id || !['question', 'revision', 'doubt', 'grade'].includes(type || '')) {
    return NextResponse.json({ error: 'A valid item type and id are required.' }, { status: 400 })
  }

  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)
  if (type === 'question') {
    workspace.mockQuestions = workspace.mockQuestions.filter(item => item.id !== id)
  } else if (type === 'revision') {
    workspace.revisionSheets = workspace.revisionSheets.filter(item => item.id !== id)
  } else if (type === 'doubt') {
    workspace.doubts = workspace.doubts.filter(item => item.id !== id)
  } else {
    workspace.gradeEntries = workspace.gradeEntries.filter(item => item.id !== id)
  }
  writeDb(db)
  return NextResponse.json({ deletedId: id })
}
