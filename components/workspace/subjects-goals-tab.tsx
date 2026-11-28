'use client'

import React, { useState } from 'react'
import { BookMarked, Check, Plus, Sparkles, Target, Trash2 } from 'lucide-react'
import type { ExamGoal, StudyGoal, SubjectItem } from '@/lib/types'

interface Props {
  subjects: SubjectItem[]
  goals: StudyGoal[]
  exams: ExamGoal[]
  onRefresh: () => Promise<void>
  onPlanGenerated: () => void
  notify: (msg: string, type?: 'ok' | 'err') => void
}

export function SubjectsGoalsTab({
  subjects,
  goals,
  exams,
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
  const [planDate, setPlanDate] = useState('2026-12-16')
  const [planTopics, setPlanTopics] = useState('')
  const [planBusy, setPlanBusy] = useState(false)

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
        }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Failed to generate plan', 'err')
      notify(data.message)
      await onRefresh()
      onPlanGenerated()
    } finally {
      setPlanBusy(false)
    }
  }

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
            <Sparkles size={16} className="text-indigo" /> Auto-Generate Exam Study Plan
          </h4>
        </div>
        <form className="ws-inline-form" onSubmit={handleGeneratePlan}>
          <div className="st-form-row-2">
            <select value={planSubject} onChange={e => setPlanSubject(e.target.value)}>
              {subjects.map(s => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <input type="date" value={planDate} onChange={e => setPlanDate(e.target.value)} />
          </div>
          <textarea
            rows={2}
            placeholder="Optional comma-separated topics (or leave blank to use unfinished syllabus topics)..."
            value={planTopics}
            onChange={e => setPlanTopics(e.target.value)}
          />
          <button type="submit" className="st-btn-primary" disabled={planBusy}>
            <Sparkles size={14} /> {planBusy ? 'Generating...' : 'Distribute Topics Across Calendar'}
          </button>
        </form>

        <div className="ws-exam-mini-list">
          {exams.map(ex => (
            <div key={ex.id} className="ws-pill">
              {ex.subject}: {ex.daysLeft}d left ({ex.completedHours}/{ex.targetHours}h)
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
