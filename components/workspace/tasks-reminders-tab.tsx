'use client'

import React, { useState } from 'react'
import { Bell, CalendarClock, CheckSquare, Mail, Plus, RefreshCw, Trash2 } from 'lucide-react'
import type {
  SubmissionStatus,
  SubjectItem,
  TaskItem,
  TaskKind,
  TaskPriority,
  TaskStatus,
} from '@/lib/types'

interface Props {
  tasks: TaskItem[]
  subjects: SubjectItem[]
  onRefresh: () => Promise<void>
  notify: (msg: string, type?: 'ok' | 'err') => void
}

export function TasksRemindersTab({ tasks, subjects, onRefresh, notify }: Props) {
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState(subjects[0]?.name || 'DSA & Algorithms')
  const [deadline, setDeadline] = useState('2026-12-01')
  const [priority, setPriority] = useState<TaskPriority>('High')
  const [status, setStatus] = useState<TaskStatus>('to-do')
  const [kind, setKind] = useState<TaskKind>('task')
  const [filterStatus, setFilterStatus] = useState<'all' | TaskStatus>('all')
  const [emailReminder, setEmailReminder] = useState(true)
  const [submissionDrafts, setSubmissionDrafts] = useState<
    Record<
      string,
      {
        status: SubmissionStatus
        marksObtained: string
        maxMarks: string
        feedback: string
      }
    >
  >({})

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, subject, deadline, priority, status, kind }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Failed to add task', 'err')
    setTitle('')
    setKind('task')
    notify(data.message)
    await onRefresh()
  }

  const handleStatusChange = async (id: string, nextStatus: TaskStatus) => {
    const res = await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: nextStatus }),
    })
    if (res.ok) notify(`Task moved to "${nextStatus}"`)
    await onRefresh()
  }

  const handleDeleteTask = async (id: string) => {
    await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' })
    notify('Task deleted.')
    await onRefresh()
  }

  const getSubmissionDraft = (task: TaskItem) =>
    submissionDrafts[task.id] || {
      status: task.submissionStatus || 'pending',
      marksObtained: task.marksObtained?.toString() || '',
      maxMarks: task.maxMarks?.toString() || '',
      feedback: task.teacherFeedback || '',
    }

  const handleSaveSubmission = async (task: TaskItem) => {
    const draft = getSubmissionDraft(task)
    try {
      const res = await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: task.id,
          submissionStatus: draft.status,
          marksObtained: draft.marksObtained ? Number(draft.marksObtained) : null,
          maxMarks: draft.maxMarks ? Number(draft.maxMarks) : null,
          teacherFeedback: draft.feedback,
        }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Failed to save submission details.', 'err')
      notify('Submission details saved.')
      await onRefresh()
    } catch {
      notify('Could not save submission details.', 'err')
    }
  }

  const handleRescheduleMissed = async () => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reschedule-missed' }),
    })
    const data = await res.json()
    notify(data.message)
    await onRefresh()
  }

  const handleBrowserNotify = async () => {
    const dueSoon = tasks.filter(t => t.status !== 'done')
    const msg =
      dueSoon.length > 0
        ? `Upcoming deadline: ${dueSoon[0].title} (${dueSoon[0].deadline})`
        : 'All tasks completed!'

    if (typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await Notification.requestPermission()
      if (perm === 'granted') {
        new Notification('Study Flow Deadline Reminder', { body: msg })
        notify('Browser notification sent!')
        return
      }
    }
    notify(`Reminder: ${msg}`)
  }

  const visibleTasks = filterStatus === 'all' ? tasks : tasks.filter(t => t.status === filterStatus)
  const overdueCount = tasks.filter(t => t.status !== 'done' && t.deadline < '2026-11-28').length

  return (
    <div className="ws-panel-grid">
      {/* Add Task & Deadline Reminders */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <CheckSquare size={16} className="text-indigo" /> Add Task or Assignment
          </h4>
          <button type="button" className="ws-mini-btn" onClick={handleBrowserNotify}>
            <Bell size={13} /> Test Browser Alert
          </button>
        </div>

        <form className="ws-inline-form" onSubmit={handleAddTask}>
          <input
            type="text"
            placeholder="Assignment or task title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <div className="st-form-row-2">
            <select value={subject} onChange={e => setSubject(e.target.value)}>
              {subjects.map(s => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
          </div>
          <div className="st-form-row-2">
            <select value={priority} onChange={e => setPriority(e.target.value as TaskPriority)}>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
            <select value={kind} onChange={e => setKind(e.target.value as TaskKind)}>
              <option value="task">Task</option>
              <option value="assignment">Assignment</option>
              <option value="lab">Lab</option>
            </select>
          </div>
          <div className="st-form-row-2">
            <select value={status} onChange={e => setStatus(e.target.value as TaskStatus)}>
              <option value="to-do">To-Do</option>
              <option value="in progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <button type="submit" className="st-btn-small-primary">
            <Plus size={14} /> Add Task
          </button>
        </form>

        <div className="ws-reminder-box">
          <label className="ws-switch-row">
            <Mail size={15} className="text-indigo" />
            <span>Email & browser reminders 24h before due dates</span>
            <input
              type="checkbox"
              checked={emailReminder}
              onChange={e => {
                setEmailReminder(e.target.checked)
                notify(e.target.checked ? 'Deadline reminders enabled.' : 'Deadline reminders paused.')
              }}
            />
          </label>
          <div className="ws-reschedule-row">
            <span>
              <CalendarClock size={14} /> {overdueCount} missed/overdue task(s) detected
            </span>
            <button type="button" className="st-btn-outline" onClick={handleRescheduleMissed}>
              <RefreshCw size={13} /> Reschedule Missed Tasks
            </button>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>Tasks ({visibleTasks.length})</h4>
          <div className="planner-filter-pills">
            {(['all', 'to-do', 'in progress', 'done'] as const).map(st => (
              <button
                key={st}
                type="button"
                className={`filter-btn ${filterStatus === st ? 'active' : ''}`}
                onClick={() => setFilterStatus(st)}
              >
                {st === 'all' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="ws-list">
          {visibleTasks.map(task => {
            const draft = getSubmissionDraft(task)
            return (
              <React.Fragment key={task.id}>
                <div className={`ws-list-row ${task.status === 'done' ? 'is-done' : ''}`}>
                  <div className="ws-list-main">
                    <strong>{task.title}</strong>
                    <small>
                      {task.subject} · Due {task.deadline} ·{' '}
                      <span className={`ws-prio ${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </small>
                  </div>
                  <select
                    className="ws-status-select"
                    value={task.status}
                    onChange={e => handleStatusChange(task.id, e.target.value as TaskStatus)}
                  >
                    <option value="to-do">To-Do</option>
                    <option value="in progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                  <button
                    type="button"
                    className="ws-mini-btn danger"
                    onClick={() => handleDeleteTask(task.id)}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                {(task.kind === 'assignment' || task.kind === 'lab') && (
                  <div className="ws-submission-form">
                    <strong>{task.kind === 'lab' ? 'Lab' : 'Assignment'} submission</strong>
                    <div className="st-form-row-2">
                      <label>
                        Status
                        <select
                          value={draft.status}
                          onChange={e =>
                            setSubmissionDrafts(current => ({
                              ...current,
                              [task.id]: {
                                ...draft,
                                status: e.target.value as SubmissionStatus,
                              },
                            }))
                          }
                        >
                          <option value="pending">Not submitted</option>
                          <option value="submitted">Submitted</option>
                          <option value="graded">Graded</option>
                        </select>
                      </label>
                      <div className="ws-row-inline">
                        <label>
                          Marks
                          <input
                            type="number"
                            min="0"
                            value={draft.marksObtained}
                            onChange={e =>
                              setSubmissionDrafts(current => ({
                                ...current,
                                [task.id]: { ...draft, marksObtained: e.target.value },
                              }))
                            }
                          />
                        </label>
                        <label>
                          Out of
                          <input
                            type="number"
                            min="1"
                            value={draft.maxMarks}
                            onChange={e =>
                              setSubmissionDrafts(current => ({
                                ...current,
                                [task.id]: { ...draft, maxMarks: e.target.value },
                              }))
                            }
                          />
                        </label>
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={1000}
                      value={draft.feedback}
                      placeholder="Teacher feedback..."
                      onChange={e =>
                        setSubmissionDrafts(current => ({
                          ...current,
                          [task.id]: { ...draft, feedback: e.target.value },
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="st-btn-outline"
                      onClick={() => handleSaveSubmission(task)}
                    >
                      Save submission details
                    </button>
                  </div>
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>
    </div>
  )
}
