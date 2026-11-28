import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'
import type { TaskItem, TaskPriority, TaskStatus } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    // Missed-task rescheduling action
    if (body.action === 'reschedule-missed') {
      const slots: Array<'09:00' | '11:30' | '14:00' | '17:00'> = ['09:00', '11:30', '14:00', '17:00']
      const todayRef = '2026-11-28'
      const missedTasks = workspace.tasks.filter(
        t => t.status !== 'done' && t.deadline < todayRef
      )
      const incompletePastSessions = workspace.sessions.filter(
        s => s.weekOffset === 0 && s.dayIndex < 4 && !s.completed
      )

      let movedCount = 0

      const findFreeSlot = (startDay: number): { dayIndex: number; timeSlot: '09:00' | '11:30' | '14:00' | '17:00' } | null => {
        for (let d = startDay; d <= 6; d++) {
          for (const slot of slots) {
            const occupied = workspace.sessions.some(
              s => s.weekOffset === 0 && s.dayIndex === d && s.timeSlot === slot
            )
            if (!occupied) return { dayIndex: d, timeSlot: slot }
          }
        }
        return null
      }

      for (const task of missedTasks) {
        const free = findFreeSlot(4)
        if (!free) break
        task.deadline = '2026-11-30'
        task.scheduledDayIndex = free.dayIndex
        task.scheduledTimeSlot = free.timeSlot
        workspace.sessions.push({
          id: `resched-tsk-${Date.now()}-${movedCount}`,
          title: `Catch-up: ${task.title}`,
          subtitle: `Rescheduled · 60m`,
          subject: task.subject,
          category: 'study',
          color: 'focus-rose',
          weekOffset: 0,
          dayIndex: free.dayIndex,
          timeSlot: free.timeSlot,
          durationMinutes: 60,
          completed: false,
        })
        movedCount++
      }

      for (const ses of incompletePastSessions) {
        const free = findFreeSlot(4)
        if (!free) break
        ses.dayIndex = free.dayIndex
        ses.timeSlot = free.timeSlot
        ses.subtitle = `${ses.subtitle.split('·')[0].trim()} · Rescheduled`
        movedCount++
      }

      writeDb(db)
      return NextResponse.json({
        movedCount,
        message:
          movedCount > 0
            ? `Rescheduled ${movedCount} missed task/session(s) to open weekend slots!`
            : 'No missed tasks or overdue sessions found — you are all caught up!',
      })
    }

    const { title, subject, deadline, priority, status } = body as Partial<TaskItem>
    if (!title?.trim()) {
      return NextResponse.json({ error: 'Task title is required.' }, { status: 400 })
    }

    const newTask: TaskItem = {
      id: `tsk-${Date.now()}`,
      title: title.trim(),
      subject: (subject || 'DSA & Algorithms').trim(),
      deadline: deadline || '2026-12-02',
      priority: (['High', 'Medium', 'Low'].includes(String(priority)) ? priority : 'Medium') as TaskPriority,
      status: (['to-do', 'in progress', 'done'].includes(String(status)) ? status : 'to-do') as TaskStatus,
    }

    workspace.tasks.unshift(newTask)
    writeDb(db)
    return NextResponse.json({ task: newTask, message: 'Task added!' }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to process task request.' }, { status: 400 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, status, priority, title, deadline, subject } = body as Partial<TaskItem>
    if (!id) return NextResponse.json({ error: 'Task id required.' }, { status: 400 })

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)
    const idx = workspace.tasks.findIndex(t => t.id === id)
    if (idx === -1) return NextResponse.json({ error: 'Task not found.' }, { status: 404 })

    workspace.tasks[idx] = {
      ...workspace.tasks[idx],
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(title ? { title: title.trim() } : {}),
      ...(deadline ? { deadline } : {}),
      ...(subject ? { subject } : {}),
    }
    writeDb(db)
    return NextResponse.json({ task: workspace.tasks[idx], message: 'Task updated!' })
  } catch {
    return NextResponse.json({ error: 'Failed to update task.' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Task id required.' }, { status: 400 })

  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)
  workspace.tasks = workspace.tasks.filter(t => t.id !== id)
  writeDb(db)
  return NextResponse.json({ deletedId: id, message: 'Task deleted.' })
}
