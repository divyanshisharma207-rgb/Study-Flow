'use client'

import React from 'react'
import { Award, BarChart3, Flame, Lightbulb, Trophy, CheckCircle2 } from 'lucide-react'
import type { DashboardPayload } from '@/lib/types'

interface Props {
  data: DashboardPayload
}

export function AnalyticsLeaderboardTab({ data }: Props) {
  const { analytics, friends, weeklyCompletedHours, streakDays, user } = data
  const maxDaily = Math.max(1, ...analytics.dailyHours.map(d => d.hours))
  const maxSubj = Math.max(1, ...analytics.subjectHours.map(s => s.hours))

  const leaderboard = [
    ...friends.map(f => ({
      id: f.id,
      name: f.name,
      hours: f.weeklyHours,
      streak: f.streakDays,
      isYou: false,
    })),
    {
      id: 'you',
      name: user ? `${user.name} (You)` : 'You',
      hours: weeklyCompletedHours,
      streak: streakDays,
      isYou: true,
    },
  ].sort((a, b) => b.hours - a.hours)

  return (
    <div className="ws-panel-grid">
      {/* Chart 1: Weekly Study Hours */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <BarChart3 size={16} className="text-indigo" /> Weekly Study Hours
          </h4>
          <span className="ws-pill">{weeklyCompletedHours}h completed</span>
        </div>
        <div className="ws-bar-chart">
          {analytics.dailyHours.map(d => (
            <div key={d.day} className="ws-bar-col">
              <span className="ws-bar-val">{d.hours}h</span>
              <div className="ws-bar-track">
                <div
                  className="ws-bar-fill"
                  style={{ height: `${Math.max(8, Math.round((d.hours / maxDaily) * 100))}%` }}
                />
              </div>
              <span className="ws-bar-label">{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chart 2: Subject-wise Time & Tasks Completed */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>Subject-wise Time & Tasks</h4>
          <span className="ws-pill emerald">
            <CheckCircle2 size={12} /> {analytics.tasksCompletedCount}/{analytics.tasksTotalCount} tasks done
          </span>
        </div>
        <div className="ws-subj-bars">
          {analytics.subjectHours.length === 0 ? (
            <p className="ws-muted">Complete study sessions to see subject breakdown.</p>
          ) : (
            analytics.subjectHours.map(s => (
              <div key={s.subject} className="ws-subj-row">
                <div className="ws-subj-row-head">
                  <span>{s.subject}</span>
                  <strong>{s.hours}h</strong>
                </div>
                <div className="stat-progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.round((s.hours / maxSubj) * 100)}%`,
                      background: s.color,
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Productivity Insights & Badges */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <Lightbulb size={16} className="text-amber" /> Productivity Insights & Badges
          </h4>
        </div>
        <div className="ws-insight-banner">
          <strong>Peak Focus Window: {analytics.peakTimeOfDay}</strong>
          <p>
            You log your highest-focus study minutes in the <strong>{analytics.peakTimeOfDay}</strong>.
            Schedule tough topics like DSA or Exam Prep in this window.
          </p>
        </div>

        <div className="ws-badges-grid">
          {analytics.badges.map(b => (
            <div key={b.id} className={`ws-badge-tile ${b.earned ? 'earned' : 'locked'}`}>
              <Award size={16} />
              <div>
                <strong>{b.title}</strong>
                <small>{b.description}</small>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Friends Leaderboard */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <Trophy size={16} className="text-amber" /> Study Circle Leaderboard
          </h4>
          <span className="ws-pill">This Week</span>
        </div>
        <div className="ws-leaderboard">
          {leaderboard.map((row, idx) => (
            <div key={row.id} className={`ws-lb-row ${row.isYou ? 'is-you' : ''}`}>
              <span className="ws-lb-rank">#{idx + 1}</span>
              <strong className="ws-lb-name">{row.name}</strong>
              <span className="ws-lb-streak">
                <Flame size={13} /> {row.streak}d
              </span>
              <span className="ws-lb-hours">{row.hours}h</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
