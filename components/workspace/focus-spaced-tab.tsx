'use client'

import React, { useEffect, useState } from 'react'
import { Clock3, Pause, Play, Repeat, RotateCcw } from 'lucide-react'
import type { StudyLogEntry, SubjectItem } from '@/lib/types'

interface Props {
  subjects: SubjectItem[]
  studyLogs: StudyLogEntry[]
  timerRunning: boolean
  timerSeconds: number
  timerPhase: 'focus' | 'break'
  activeTimerMode: 'pomodoro' | 'open'
  timerSubject: string
  setTimerSubject: (s: string) => void
  onToggleRun: () => void
  onSwitchMode: (m: 'pomodoro' | 'open') => void
  onLogTimer: (minutes?: number) => Promise<void>
  onRefresh: () => Promise<void>
  notify: (msg: string, type?: 'ok' | 'err') => void
}

function formatClock(totalSeconds: number) {
  const hrs = Math.floor(totalSeconds / 3600)
  const mins = Math.floor((totalSeconds % 3600) / 60)
  const secs = totalSeconds % 60
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

const BREAK_SUGGESTIONS = [
  { title: 'Stretch break', text: 'Stand up and gently stretch your shoulders and back.' },
  { title: 'Water break', text: 'Drink some water and give your eyes a screen break.' },
  { title: 'Short walk', text: 'Take a short walk, then return refreshed.' },
]

export function FocusSpacedTab({
  subjects,
  studyLogs,
  timerRunning,
  timerSeconds,
  timerPhase,
  activeTimerMode,
  timerSubject,
  setTimerSubject,
  onToggleRun,
  onSwitchMode,
  onLogTimer,
  onRefresh,
  notify,
}: Props) {
  const [manualMins, setManualMins] = useState(45)
  const [breakSuggestionIndex, setBreakSuggestionIndex] = useState(0)

  useEffect(() => {
    if (timerPhase === 'break') {
      setBreakSuggestionIndex(index => (index + 1) % BREAK_SUGGESTIONS.length)
    }
  }, [timerPhase])

  const spacedQueue = subjects.flatMap(s =>
    s.topics
      .filter(t => t.nextReviewAt)
      .map(t => ({
        subjectId: s.id,
        subjectName: s.name,
        color: s.color,
        ...t,
      }))
  )

  const handleMarkReviewed = async (subjectId: string, topicId: string) => {
    const res = await fetch('/api/subjects', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectId, topicId, action: 'review' }),
    })
    const data = await res.json()
    if (res.ok) notify(data.message)
    await onRefresh()
  }

  return (
    <div className="ws-panel-grid">
      {/* Subject-Linked Pomodoro Timer & Session Log */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <Clock3 size={16} className="text-indigo" /> Subject-Linked Focus Timer
          </h4>
          <div className="planner-filter-pills">
            <button
              type="button"
              className={`filter-btn ${activeTimerMode === 'pomodoro' ? 'active' : ''}`}
              onClick={() => onSwitchMode('pomodoro')}
            >
              Pomodoro 25/5
            </button>
            <button
              type="button"
              className={`filter-btn ${activeTimerMode === 'open' ? 'active' : ''}`}
              onClick={() => onSwitchMode('open')}
            >
              Stopwatch
            </button>
          </div>
        </div>

        <div className="ws-timer-box">
          <select
            className="ws-status-select"
            value={timerSubject}
            onChange={e => setTimerSubject(e.target.value)}
          >
            {subjects.map(s => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          <p className="ws-muted">
            {timerPhase === 'break' ? 'Pomodoro break' : 'Focus session'}
          </p>
          <div className="ws-big-clock">{formatClock(timerSeconds)}</div>

          <div className="timer-controls-mock">
            <button type="button" className="btn-timer-action" onClick={onToggleRun}>
              {timerRunning ? (
                <>
                  <Pause size={14} /> {timerPhase === 'break' ? 'Pause Break' : 'Pause'}
                </>
              ) : (
                <>
                  <Play size={14} fill="currentColor" />
                  {timerPhase === 'break' ? 'Resume Break' : 'Start Focus'}
                </>
              )}
            </button>
            <button type="button" className="btn-timer-quiet" onClick={() => onLogTimer()}>
              <RotateCcw size={14} /> {timerPhase === 'break' ? 'End Break' : 'Log & Reset'}
            </button>
          </div>

          {timerPhase === 'break' && (
            <div className="ws-break-prompt" role="status">
              <strong>{BREAK_SUGGESTIONS[breakSuggestionIndex].title}</strong>
              <span>{BREAK_SUGGESTIONS[breakSuggestionIndex].text}</span>
            </div>
          )}

          {timerPhase === 'focus' && (
            <div className="ws-row-inline" style={{ marginTop: 12 }}>
              <input
                type="number"
                min={5}
                max={240}
                value={manualMins}
                onChange={e => setManualMins(Number(e.target.value))}
              />
              <button
                type="button"
                className="st-btn-outline"
                onClick={() => onLogTimer(manualMins)}
              >
                + Log {manualMins}m Manual
              </button>
            </div>
          )}
        </div>

        <h5 className="ws-subhead">Recent Study Session Logs</h5>
        <div className="ws-list">
          {studyLogs.slice(0, 6).map(l => (
            <div key={l.id} className="ws-list-row">
              <span className="ws-pill">{l.timeOfDay}</span>
              <div className="ws-list-main">
                <strong>{l.subject}</strong>
                <small>
                  {l.minutes} min · {l.mode}
                </small>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Spaced Repetition Schedule */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <Repeat size={16} className="text-emerald" /> Spaced Repetition Queue
          </h4>
          <span className="ws-pill">{spacedQueue.length} topics tracked</span>
        </div>
        <p className="ws-muted">
          Topics are automatically scheduled for revision at expanding intervals (1d → 3d → 7d → 15d)
          based on when you last studied them.
        </p>

        <div className="ws-list">
          {spacedQueue.map(item => (
            <div key={item.id} className="ws-list-row">
              <div className="ws-list-main">
                <strong>{item.title}</strong>
                <small>
                  <span style={{ color: item.color, fontWeight: 700 }}>{item.subjectName}</span> · Next
                  review: <strong>{item.nextReviewAt}</strong> ({item.intervalDays || 1}d interval)
                </small>
                {item.latestQuizScore !== undefined && item.latestQuizScore < 70 && (
                  <small className="ws-weak-topic">
                    Weak topic · {item.latestQuizScore}% quiz score · extra revision scheduled
                  </small>
                )}
                {item.needsRevision && (
                  <small className="ws-weak-topic">
                    Needs revision · scheduled for today
                  </small>
                )}
              </div>
              <button
                type="button"
                className="st-btn-small-primary"
                onClick={() => handleMarkReviewed(item.subjectId, item.id)}
              >
                Review Done
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
