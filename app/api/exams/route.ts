import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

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
