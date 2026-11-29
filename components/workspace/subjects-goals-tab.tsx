'use client'

import React, { useState } from 'react'
import { Bell, BookMarked, Calculator, Check, GraduationCap, Plus, Sparkles, Target, Trash2 } from 'lucide-react'
import type { ExamGoal, GradeEntry, StudyGoal, SubjectItem } from '@/lib/types'

interface Props {
  subjects: SubjectItem[]
  goals: StudyGoal[]
  exams: ExamGoal[]
  gradeEntries: GradeEntry[]
  onRefresh: () => Promise<void>
  onPlanGenerated: (weekOffset: number) => void
  notify: (msg: string, type?: 'ok' | 'err') => void
}

export function SubjectsGoalsTab({
  subjects,
  goals,
  exams,
  gradeEntries,
  onRefresh,
  onPlanGenerated,
  notify,
}: Props) {
  const [newSubjName, setNewSubjName] = useState('')
  const [topicInputs, setTopicInputs] = useState<Record<string, string>>({})

  const [goalTitle, setGoalTitle] = useState('')
  const [goalSubject, setGoalSubject] = useState(subjects[0]?.name || 'DSA & Algorithms')
  const [goalPeriod, setGoalPeriod] = useState<'daily' | 'weekly'>('daily')
  const [goalHours, setGoalHours] = useState(3)

  const [planSubject, setPlanSubject] = useState(subjects[0]?.name || 'Database Systems')
  const [planDate, setPlanDate] = useState('')
  const [todayDate, setTodayDate] = useState('')
  const [latestPlanDate, setLatestPlanDate] = useState('')
  const [planTopics, setPlanTopics] = useState('')
  const [studyHoursPerDay, setStudyHoursPerDay] = useState(2)
  const [planBusy, setPlanBusy] = useState(false)
  const [gradeSubject, setGradeSubject] = useState(subjects[0]?.name || '')
  const [gradeMarks, setGradeMarks] = useState('')
  const [gradeMaxMarks, setGradeMaxMarks] = useState('100')
  const [gradeCredits, setGradeCredits] = useState('3')
  const [examTitle, setExamTitle] = useState('')
  const [examSubject, setExamSubject] = useState(subjects[0]?.name || '')
  const [examDate, setExamDate] = useState('')
  const [examTargetHours, setExamTargetHours] = useState(20)
  const [examReminders, setExamReminders] = useState(true)
  const [examReminderDays, setExamReminderDays] = useState([7, 3, 1])

  React.useEffect(() => {
    if (!gradeSubject && subjects[0]) setGradeSubject(subjects[0].name)
  }, [gradeSubject, subjects])

  React.useEffect(() => {
    const saved = gradeEntries.find(entry => entry.subject === gradeSubject)
    setGradeMarks(saved ? String(saved.marks) : '')
    setGradeMaxMarks(saved ? String(saved.maxMarks) : '100')
    setGradeCredits(saved ? String(saved.credits) : '3')
  }, [gradeSubject, gradeEntries])

  React.useEffect(() => {
    const today = new Date()
    const toDateInput = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    setTodayDate(toDateInput(today))
    const defaultExamDate = new Date(today)
    defaultExamDate.setDate(defaultExamDate.getDate() + 14)
    setPlanDate(toDateInput(defaultExamDate))
    setExamDate(toDateInput(defaultExamDate))
    today.setDate(today.getDate() + 365)
    setLatestPlanDate(toDateInput(today))
  }, [])

  React.useEffect(() => {
    if (!examSubject && subjects[0]) setExamSubject(subjects[0].name)
  }, [examSubject, subjects])

  React.useEffect(() => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    for (const exam of exams) {
      if (!exam.reminderEnabled) continue
      const date = new Date(`${exam.examDate}T00:00:00`)
      const daysLeft = Math.ceil((date.getTime() - today.getTime()) / 86_400_000)
      if (daysLeft < 0 || !exam.reminderDays?.includes(daysLeft)) continue
      const key = `studyflow-exam-${exam.id}-${daysLeft}`
      if (window.localStorage.getItem(key)) continue
      new Notification(`Exam in ${daysLeft === 0 ? 'today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'}`}`, {
        body: `${exam.title} - ${exam.subject}`,
      })
      window.localStorage.setItem(key, 'shown')
    }
  }, [exams])

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newSubjName }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Error', 'err')
    setNewSubjName('')
    notify(data.message)
    await onRefresh()
  }

  const handleAddTopic = async (subjectId: string, e: React.FormEvent) => {
    e.preventDefault()
    const title = topicInputs[subjectId] || ''
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add-topic', subjectId, title }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Error', 'err')
    setTopicInputs(prev => ({ ...prev, [subjectId]: '' }))
    notify(data.message)
    await onRefresh()
  }

  const handleToggleTopic = async (subjectId: string, topicId: string) => {
    await fetch('/api/subjects', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectId, topicId, action: 'toggle' }),
    })
    await onRefresh()
  }

  const handleMarkWeakTopic = async (subjectId: string, topicId: string) => {
    const res = await fetch('/api/subjects', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectId, topicId, action: 'mark-weak' }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Could not update revision status.', 'err')
    notify(data.message)
    await onRefresh()
  }

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: goalTitle,
        subject: goalSubject,
        period: goalPeriod,
        targetHours: goalHours,
      }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Error', 'err')
    setGoalTitle('')
    notify(data.message)
    await onRefresh()
  }

  const handleLogGoal = async (id: string) => {
    const res = await fetch('/api/goals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, addHours: 0.5 }),
    })
    const data = await res.json()
    if (res.ok) notify(data.message)
    await onRefresh()
  }

  const handleDeleteGoal = async (id: string) => {
    await fetch(`/api/goals?id=${id}`, { method: 'DELETE' })
    await onRefresh()
  }

  const handleAddExam = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: examSubject,
          title: examTitle,
          examDate,
          targetHours: examTargetHours,
          reminderEnabled: examReminders,
          reminderDays: examReminderDays,
        }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Could not add exam.', 'err')

      if (examReminders && 'Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission()
      }
      setExamTitle('')
      setExamTargetHours(20)
      notify(data.message)
      await onRefresh()
    } catch {
      notify('Could not add the exam.', 'err')
    }
  }

  const handleTestExamReminder = async (exam: ExamGoal) => {
    if (!('Notification' in window)) {
      notify('Browser notifications are not supported in this browser.', 'err')
      return
    }
    const permission = Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission()
    if (permission !== 'granted') {
      notify('Enable browser notifications to receive exam reminders.', 'err')
      return
    }
    new Notification('Study Flow Exam Reminder', {
      body: `${exam.title} - ${exam.daysLeft === 0 ? 'today' : `in ${exam.daysLeft} days`}`,
    })
    notify('Exam notification sent.')
  }

  const handleDeleteExam = async (examId: string) => {
    const res = await fetch(`/api/exams?examId=${encodeURIComponent(examId)}`, {
      method: 'DELETE',
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Could not remove exam.', 'err')
    notify(data.message)
    await onRefresh()
  }

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault()
    setPlanBusy(true)
    try {
      const res = await fetch('/api/study-plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: planSubject,
          examDate: planDate,
          syllabusInput: planTopics,
          studyHoursPerDay,
        }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Failed to generate plan', 'err')
      notify(`${data.message} Spread across ${data.studyDays} day(s); exam in ${data.daysLeft} day(s).`)
      await onRefresh()
      onPlanGenerated(data.firstWeekOffset)
    } catch {
      notify('Could not generate the study plan. Please try again.', 'err')
    } finally {
      setPlanBusy(false)
    }
  }

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/study-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save-grade',
          subject: gradeSubject,
          marks: Number(gradeMarks),
          maxMarks: Number(gradeMaxMarks),
          credits: Number(gradeCredits),
        }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Could not save marks.', 'err')
      notify(data.message)
      await onRefresh()
    } catch {
      notify('Could not save marks.', 'err')
    }
  }

  const handleDeleteGrade = async (id: string) => {
    try {
      const res = await fetch(`/api/study-tools?type=grade&id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const data = await res.json()
        return notify(data.error || 'Could not remove marks.', 'err')
      }
      notify('Marks removed.')
      await onRefresh()
    } catch {
      notify('Could not remove marks.', 'err')
    }
  }

  const gradeForPercentage = (percentage: number) => {
    if (percentage >= 90) return { label: 'A+', points: 10 }
    if (percentage >= 80) return { label: 'A', points: 9 }
    if (percentage >= 70) return { label: 'B', points: 8 }
    if (percentage >= 60) return { label: 'C', points: 7 }
    if (percentage >= 50) return { label: 'D', points: 6 }
    if (percentage >= 40) return { label: 'E', points: 5 }
    return { label: 'F', points: 0 }
  }

  const enteredMarks = Number(gradeMarks)
  const enteredMaxMarks = Number(gradeMaxMarks)
  const enteredCredits = Number(gradeCredits)
  const gradePreview =
    gradeSubject &&
    gradeMarks.trim() !== '' &&
    gradeMaxMarks.trim() !== '' &&
    gradeCredits.trim() !== '' &&
    Number.isFinite(enteredMarks) &&
    enteredMarks >= 0 &&
    enteredMaxMarks > 0 &&
    enteredMarks <= enteredMaxMarks &&
    enteredCredits > 0
      ? {
          subject: gradeSubject,
          marks: enteredMarks,
          maxMarks: enteredMaxMarks,
          credits: enteredCredits,
          id: 'preview',
          updatedAt: '',
        }
      : null
  const gradeTotals = [
    ...gradeEntries.filter(entry => entry.subject !== gradeSubject),
    ...(gradePreview ? [gradePreview] : []),
  ].reduce(
    (total, entry) => {
      const percentage = (entry.marks / entry.maxMarks) * 100
      const grade = gradeForPercentage(percentage)
      return {
        points: total.points + grade.points * entry.credits,
        credits: total.credits + entry.credits,
      }
    },
    { points: 0, credits: 0 }
  )
  const predictedGrade = gradePreview
    ? gradeForPercentage((gradePreview.marks / gradePreview.maxMarks) * 100)
    : null

  return (
    <div className="ws-panel-grid">
      {/* Subject & Syllabus Tracker */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <BookMarked size={16} className="text-indigo" /> Subjects & Syllabus Tracker
          </h4>
        </div>

        <form className="ws-row-inline" onSubmit={handleAddSubject}>
          <input
            type="text"
            placeholder="Add new subject (e.g. Linear Algebra)..."
            value={newSubjName}
            onChange={e => setNewSubjName(e.target.value)}
          />
          <button type="submit" className="st-btn-small-primary">
            <Plus size={14} /> Add
          </button>
        </form>

        <div className="ws-syllabus-list">
          {subjects.map(s => {
            const done = s.topics.filter(t => t.completed).length
            const pct = s.topics.length ? Math.round((done / s.topics.length) * 100) : 0
            return (
              <div key={s.id} className="ws-subj-box">
                <div className="ws-subj-row-head">
                  <strong style={{ color: s.color }}>{s.name}</strong>
                  <span className="ws-pill">{pct}% ({done}/{s.topics.length})</span>
                </div>
                <div className="stat-progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: s.color }} />
                </div>

                <div className="ws-topics-list">
                  {s.topics.map(t => (
                    <label key={t.id} className={`ws-topic-item ${t.completed ? 'is-done' : ''}`}>
                      <button
                        type="button"
                        className={`ws-check ${t.completed ? 'checked' : ''}`}
                        onClick={() => handleToggleTopic(s.id, t.id)}
                      >
                        {t.completed && <Check size={11} />}
                      </button>
                      <span>{t.title}</span>
                      {t.needsRevision && (
                        <small className="ws-weak-topic">
                          Needs revision · review today
                        </small>
                      )}
                      {t.latestQuizScore !== undefined && (
                        <small className={t.latestQuizScore < 70 ? 'ws-weak-topic' : 'ws-muted'}>
                          Quiz {t.latestQuizScore}%{t.latestQuizScore < 70 ? ' · extra revision' : ''}
                        </small>
                      )}
                      <button
                        type="button"
                        className={`ws-mini-btn ${t.needsRevision ? 'active' : ''}`}
                        onClick={() => handleMarkWeakTopic(s.id, t.id)}
                      >
                        {t.needsRevision ? 'Clear weak' : 'Needs revision'}
                      </button>
                    </label>
                  ))}
                </div>

                <form className="ws-row-inline" onSubmit={e => handleAddTopic(s.id, e)}>
                  <input
                    type="text"
                    placeholder="Add chapter or topic..."
                    value={topicInputs[s.id] || ''}
                    onChange={e => setTopicInputs(prev => ({ ...prev, [s.id]: e.target.value }))}
                  />
                  <button type="submit" className="ws-mini-btn">
                    + Topic
                  </button>
                </form>
              </div>
            )
          })}
        </div>
      </div>

      {/* Goal Setting & Auto-Generated Study Plan */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <Target size={16} className="text-emerald" /> Daily & Weekly Study Goals
          </h4>
        </div>

        <form className="ws-inline-form" onSubmit={handleAddGoal}>
          <input
            type="text"
            placeholder='Goal (e.g. "3 hours of DSA")...'
            value={goalTitle}
            onChange={e => setGoalTitle(e.target.value)}
          />
          <div className="st-form-row-2">
            <select value={goalSubject} onChange={e => setGoalSubject(e.target.value)}>
              {subjects.map(s => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <div className="ws-row-inline">
              <select value={goalPeriod} onChange={e => setGoalPeriod(e.target.value as 'daily' | 'weekly')}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
              <input
                type="number"
                min={0.5}
                step={0.5}
                value={goalHours}
                onChange={e => setGoalHours(Number(e.target.value))}
              />
            </div>
          </div>
          <button type="submit" className="st-btn-outline">
            + Add Goal
          </button>
        </form>

        <div className="ws-list">
          {goals.map(g => {
            const pct = Math.min(100, Math.round((g.currentHours / g.targetHours) * 100))
            return (
              <div key={g.id} className="ws-goal-box">
                <div className="ws-subj-row-head">
                  <strong>{g.title}</strong>
                  <span>
                    {g.currentHours}h / {g.targetHours}h ({g.period})
                  </span>
                </div>
                <div className="stat-progress-bar">
                  <div className="progress-fill emerald" style={{ width: `${pct}%` }} />
                </div>
                <div className="ws-goal-actions">
                  <button type="button" className="ws-mini-btn" onClick={() => handleLogGoal(g.id)}>
                    +0.5h
                  </button>
                  <button type="button" className="ws-mini-btn danger" onClick={() => handleDeleteGoal(g.id)}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <hr className="ws-divider" />
        <div className="ws-card-head">
          <h4>
            <Bell size={16} className="text-indigo" /> Exam Details & Reminders
          </h4>
        </div>
        <form className="ws-inline-form exam-details-form" onSubmit={handleAddExam}>
          <div className="st-form-row-2">
            <label className="study-plan-field">
              <span>Exam name</span>
              <input
                type="text"
                value={examTitle}
                onChange={e => setExamTitle(e.target.value)}
                placeholder="e.g. Biology Midterm"
                maxLength={100}
              />
            </label>
            <label className="study-plan-field">
              <span>Subject</span>
              <select value={examSubject} onChange={e => setExamSubject(e.target.value)} required>
                {subjects.map(subject => (
                  <option key={subject.id} value={subject.name}>{subject.name}</option>
                ))}
                {subjects.length === 0 && <option value="General Studies">General Studies</option>}
              </select>
            </label>
          </div>
          <div className="st-form-row-2">
            <label className="study-plan-field">
              <span>Exam date</span>
              <input
                type="date"
                value={examDate}
                min={todayDate}
                max={latestPlanDate}
                onChange={e => setExamDate(e.target.value)}
                required
              />
            </label>
            <label className="study-plan-field">
              <span>Study goal (hours)</span>
              <input
                type="number"
                value={examTargetHours}
                min={1}
                max={500}
                onChange={e => setExamTargetHours(Number(e.target.value))}
                required
              />
            </label>
          </div>
          <label className="ws-check-row">
            <input
              type="checkbox"
              checked={examReminders}
              onChange={e => setExamReminders(e.target.checked)}
            />
            <span>Browser reminders at 7, 3, and 1 days before the exam</span>
          </label>
          <button type="submit" className="st-btn-primary">
            <Bell size={14} /> Add exam & reminders
          </button>
        </form>

        <hr className="ws-divider" />
        <div className="ws-card-head">
          <h4>
            <Sparkles size={16} className="text-indigo" /> Personalized Exam Study Plan
          </h4>
        </div>
        <form className="ws-inline-form" onSubmit={handleGeneratePlan}>
          <label className="study-plan-field">
            <span>Subject or exam name</span>
            <input
              type="text"
              value={planSubject}
              onChange={e => setPlanSubject(e.target.value)}
              placeholder="e.g. Biology midterm"
              maxLength={100}
              required
            />
          </label>
          <div className="st-form-row-2">
            <label className="study-plan-field">
              <span>Exam date</span>
              <input
                type="date"
                value={planDate}
                min={todayDate}
                max={latestPlanDate}
                onChange={e => setPlanDate(e.target.value)}
                required
              />
            </label>
            <label className="study-plan-field">
              <span>Study time available per day</span>
              <select
                value={studyHoursPerDay}
                onChange={e => setStudyHoursPerDay(Number(e.target.value))}
              >
                {[1, 2, 3, 4].map(hours => (
                  <option key={hours} value={hours}>
                    {hours} {hours === 1 ? 'hour' : 'hours'}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="study-plan-field">
            <span>Syllabus topics</span>
            <textarea
              rows={3}
              placeholder="Add one topic per line or separate topics with commas..."
              value={planTopics}
              onChange={e => setPlanTopics(e.target.value)}
              maxLength={4000}
            />
            <span className="study-plan-hint">
              Leave blank to use unfinished topics already tracked for this subject.
            </span>
          </label>
          <button type="submit" className="st-btn-primary" disabled={planBusy}>
            <Sparkles size={14} /> {planBusy ? 'Building your plan...' : 'Build my study plan'}
          </button>
        </form>

        <div className="ws-exam-mini-list">
          {exams.map(ex => (
            <div key={ex.id} className="ws-exam-reminder-card">
              <div>
                <strong>{ex.title}</strong>
                <span>{ex.subject} · {ex.daysLeft >= 0 ? `${ex.daysLeft}d left` : 'Completed'} · {ex.completedHours}/{ex.targetHours}h</span>
                {ex.reminderEnabled && (
                  <small><Bell size={11} /> Reminders enabled</small>
                )}
              </div>
              <div className="ws-exam-card-actions">
                <button type="button" className="ws-mini-btn" onClick={() => handleTestExamReminder(ex)}>
                  Notify
                </button>
                <button type="button" className="ws-mini-btn danger" onClick={() => handleDeleteExam(ex.id)} aria-label={`Delete ${ex.title}`}>
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <Calculator size={16} className="text-indigo" /> Internal Marks & CGPA Estimator
          </h4>
          <GraduationCap size={18} className="text-emerald" />
        </div>
        <p className="ws-muted">
          Estimate only: percentage-based 10-point grade bands. Confirm your college&apos;s grading
          rules.
        </p>
        <form className="ws-inline-form" onSubmit={handleSaveGrade}>
          <label className="study-plan-field">
            <span>Subject</span>
            <select value={gradeSubject} onChange={e => setGradeSubject(e.target.value)} required>
              {subjects.map(subject => (
                <option key={subject.id} value={subject.name}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>
          <div className="st-form-row-2">
            <label className="study-plan-field">
              <span>Internal marks</span>
              <input
                type="number"
                min="0"
                step="0.5"
                value={gradeMarks}
                onChange={e => setGradeMarks(e.target.value)}
                required
              />
            </label>
            <label className="study-plan-field">
              <span>Maximum marks</span>
              <input
                type="number"
                min="1"
                step="0.5"
                value={gradeMaxMarks}
                onChange={e => setGradeMaxMarks(e.target.value)}
                required
              />
            </label>
          </div>
          <label className="study-plan-field">
            <span>Subject credits</span>
            <input
              type="number"
              min="0.5"
              max="30"
              step="0.5"
              value={gradeCredits}
              onChange={e => setGradeCredits(e.target.value)}
              required
            />
          </label>
          {predictedGrade && gradeTotals.credits > 0 && (
            <div className="ws-grade-summary">
              <span>
                Predicted grade <strong>{predictedGrade.label} · {predictedGrade.points}/10</strong>
              </span>
              <span>
                Estimated weighted CGPA <strong>{(gradeTotals.points / gradeTotals.credits).toFixed(2)}/10</strong>
              </span>
            </div>
          )}
          <button type="submit" className="st-btn-small-primary">
            Save marks
          </button>
        </form>

        <div className="ws-list">
          {gradeEntries.map(entry => {
            const percentage = (entry.marks / entry.maxMarks) * 100
            const grade = gradeForPercentage(percentage)
            return (
              <div key={entry.id} className="ws-list-row">
                <div className="ws-list-main">
                  <strong>{entry.subject}</strong>
                  <small>
                    {entry.marks}/{entry.maxMarks} · {entry.credits} credits · {grade.label} ({grade.points}/10)
                  </small>
                </div>
                <button
                  type="button"
                  className="ws-mini-btn danger"
                  onClick={() => handleDeleteGrade(entry.id)}
                  aria-label={`Remove ${entry.subject} marks`}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
