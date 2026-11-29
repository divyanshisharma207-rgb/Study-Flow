'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  CalendarDays,
  Clock3,
  Flame,
  Users,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Target,
  X,
  Check,
  LogOut,
  UserCheck,
  Hand,
  CheckSquare,
  BookMarked,
  BrainCircuit,
  BarChart3,
  Calendar,
} from 'lucide-react'
import type {
  DashboardPayload,
  SessionCategory,
  SessionColor,
  StudySession,
  UserAccount,
} from '@/lib/types'
import { TasksRemindersTab } from './workspace/tasks-reminders-tab'
import { SubjectsGoalsTab } from './workspace/subjects-goals-tab'
import { FocusSpacedTab } from './workspace/focus-spaced-tab'
import { NotesFlashcardsAiTab } from './workspace/notes-flashcards-ai-tab'
import { AnalyticsLeaderboardTab } from './workspace/analytics-tab'
import { GroupsResourcesTab } from './workspace/groups-resources-tab'

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const TIME_SLOTS: Array<'09:00' | '11:30' | '14:00' | '17:00'> = ['09:00', '11:30', '14:00', '17:00']

export type WorkspaceTab = 'calendar' | 'tasks' | 'subjects' | 'focus' | 'notes' | 'analytics' | 'groups'

const WORKSPACE_PATHS: Record<WorkspaceTab, string> = {
  calendar: '/workspace/timetable',
  tasks: '/workspace/tasks',
  subjects: '/workspace/syllabus',
  focus: '/workspace/focus',
  notes: '/workspace/notes',
  analytics: '/workspace/analytics',
  groups: '/workspace/groups',
}

const WORKSPACE_TITLES: Record<WorkspaceTab, string> = {
  calendar: 'Timetable',
  tasks: 'Tasks & Reminders',
  subjects: 'Syllabus & Goals',
  focus: 'Focus & Spaced Repetition',
  notes: 'Notes, Flashcards & AI',
  analytics: 'Analytics & Leaderboard',
  groups: 'Groups & Resources',
}

type StudyFlowAppProps = {
  workspacePage?: WorkspaceTab
  showMarketing?: boolean
}

function getWeekMeta(weekOffset: number) {
  const today = new Date()
  const baseMonday = new Date(today)
  baseMonday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  baseMonday.setDate(baseMonday.getDate() + weekOffset * 7)

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(baseMonday)
    d.setDate(baseMonday.getDate() + i)
    return d
  })

  const fmtShort = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const yearStart = new Date(dates[0].getFullYear(), 0, 1)
  const weekNumber = Math.ceil(
    (dateDifferenceInDays(yearStart, dates[0]) + yearStart.getDay() + 1) / 7
  )

  return {
    weekNumber,
    rangeLabel: `${fmtShort(dates[0])} – ${fmtShort(dates[6])}, ${dates[6].getFullYear()}`,
    dayNumbers: dates.map(d => d.getDate()),
  }
}

function dateDifferenceInDays(start: Date, end: Date) {
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate())
  return Math.round((endUtc - startUtc) / 86_400_000)
}

function formatDurationHm(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${h}h ${m}m`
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

export default function StudyTrackLandingPage({
  workspacePage = 'calendar',
  showMarketing = true,
}: StudyFlowAppProps) {
  const router = useRouter()
  const workspaceTab = workspacePage
  const activeWorkspaceTab = showMarketing ? undefined : workspaceTab
  const [activePlanTab, setActivePlanTab] = useState<'all' | 'classes' | 'study' | 'exam'>('all')
  const [weekOffset, setWeekOffset] = useState(0)

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null)
  const [user, setUser] = useState<UserAccount | null>(null)
  const [icsUrl, setIcsUrl] = useState('https://portal.university.edu/calendar/export.ics')
  const [isLoading, setIsLoading] = useState(true)

  const [activeTimerMode, setActiveTimerMode] = useState<'pomodoro' | 'open'>('pomodoro')
  const [timerPhase, setTimerPhase] = useState<'focus' | 'break'>('focus')
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerSeconds, setTimerSeconds] = useState(25 * 60)
  const [timerSubject, setTimerSubject] = useState('DSA & Algorithms')

  const [toast, setToast] = useState<{ text: string; type?: 'ok' | 'err' } | null>(null)
  const [authModal, setAuthModal] = useState<{
    open: boolean
    tab: 'login' | 'signup'
  }>({
    open: false,
    tab: 'signup',
  })
  const [sessionModalOpen, setSessionModalOpen] = useState(false)
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authBusy, setAuthBusy] = useState(false)

  const [newTitle, setNewTitle] = useState('')
  const [newSubtitle, setNewSubtitle] = useState('')
  const [newSubject, setNewSubject] = useState('DSA & Algorithms')
  const [newCategory, setNewCategory] = useState<SessionCategory>('study')
  const [newColor, setNewColor] = useState<SessionColor>('focus-emerald')
  const [newDay, setNewDay] = useState(4)
  const [newTime, setNewTime] = useState<'09:00' | '11:30' | '14:00' | '17:00'>('17:00')
  const [newDuration, setNewDuration] = useState(60)
  const [sessionBusy, setSessionBusy] = useState(false)

  const [syncBusy, setSyncBusy] = useState(false)

  const notify = (text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ text, type })
    window.setTimeout(() => setToast(null), 3500)
  }

  const fetchDashboard = async (targetWeek = weekOffset) => {
    try {
      const res = await fetch(`/api/dashboard?weekOffset=${targetWeek}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('Failed to load')
      const data: DashboardPayload = await res.json()
      setDashboard(data)
      setUser(data.user)
      if (data.lastImportedIcsUrl) setIcsUrl(data.lastImportedIcsUrl)
    } catch {
      notify('Could not reach backend server.', 'err')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard(weekOffset)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekOffset])

  const persistTimerLog = async (minutes: number, mode: 'pomodoro' | 'open'): Promise<boolean> => {
    try {
      const res = await fetch('/api/timer/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ minutes, subject: timerSubject, mode }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      notify(data.message)
      await fetchDashboard(weekOffset)
      return true
    } catch {
      notify('Failed to log focus session.', 'err')
      return false
    }
  }

  useEffect(() => {
    if (!timerRunning) return
    if (activeTimerMode === 'pomodoro' && timerSeconds <= 0) {
      if (timerPhase === 'focus') {
        setTimerPhase('break')
        setTimerSeconds(5 * 60)
        void persistTimerLog(25, 'pomodoro')
      } else {
        setTimerRunning(false)
        setTimerPhase('focus')
        setTimerSeconds(25 * 60)
      }
      return
    }

    const id = window.setTimeout(
      () => setTimerSeconds(seconds => (activeTimerMode === 'pomodoro' ? seconds - 1 : seconds + 1)),
      1000
    )
    return () => window.clearTimeout(id)
  }, [timerRunning, activeTimerMode, timerPhase, timerSeconds])

  const switchTimerMode = (mode: 'pomodoro' | 'open') => {
    setTimerRunning(false)
    setActiveTimerMode(mode)
    setTimerPhase('focus')
    setTimerSeconds(mode === 'pomodoro' ? 25 * 60 : 0)
  }

  const logTimerToBackend = async (explicitMinutes?: number) => {
    if (activeTimerMode === 'pomodoro' && timerPhase === 'break' && explicitMinutes === undefined) {
      setTimerRunning(false)
      setTimerPhase('focus')
      setTimerSeconds(25 * 60)
      return
    }

    const minutesToLog =
      explicitMinutes ??
      (activeTimerMode === 'pomodoro'
        ? Math.max(1, Math.round((25 * 60 - timerSeconds) / 60) || 25)
        : Math.max(1, Math.round(timerSeconds / 60) || 15))

    const saved = await persistTimerLog(minutesToLog, activeTimerMode)
    if (!saved) return
    if (activeTimerMode === 'pomodoro') {
      setTimerRunning(false)
      setTimerPhase('focus')
      setTimerSeconds(25 * 60)
    } else {
      setTimerRunning(false)
      setTimerSeconds(0)
    }
  }

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthBusy(true)
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: authModal.tab,
          name: authName,
          email: authEmail,
          password: authPassword,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        notify(data.error || 'Authentication failed', 'err')
        return
      }
      setUser(data.user)
      notify(data.message)

      setAuthModal({ open: false, tab: 'login' })
      setAuthPassword('')
      await fetchDashboard(weekOffset)
    } catch {
      notify('Network error during authentication.', 'err')
    } finally {
      setAuthBusy(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    })
    setUser(null)
    notify('Signed out successfully.')
    await fetchDashboard(weekOffset)
  }

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) {
      notify('Please enter a session title.', 'err')
      return
    }
    setSessionBusy(true)
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          subtitle: newSubtitle || `${newCategory} · ${newDuration}m`,
          subject: newSubject,
          category: newCategory,
          color: newColor,
          weekOffset,
          dayIndex: newDay,
          timeSlot: newTime,
          durationMinutes: newDuration,
          completed: false,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        notify(data.error || 'Failed to add session', 'err')
        return
      }
      setSessionModalOpen(false)
      setNewTitle('')
      setNewSubtitle('')
      notify('Session saved to your workspace!')
      await fetchDashboard(weekOffset)
    } catch {
      notify('Failed to save session.', 'err')
    } finally {
      setSessionBusy(false)
    }
  }

  const handleToggleSessionComplete = async (session: StudySession) => {
    try {
      const res = await fetch(`/api/sessions/${session.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !session.completed }),
      })
      if (!res.ok) throw new Error('Update failed')
      notify(session.completed ? 'Marked as upcoming' : `Completed "${session.title}" (+${session.durationMinutes}m)`)
      await fetchDashboard(weekOffset)
    } catch {
      notify('Failed to update session.', 'err')
    }
  }

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      const res = await fetch(`/api/sessions/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      notify('Session removed from timetable.')
      await fetchDashboard(weekOffset)
    } catch {
      notify('Failed to delete session.', 'err')
    }
  }

  const handleIcsSync = async () => {
    setSyncBusy(true)
    try {
      const res = await fetch('/api/timetable/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: icsUrl, weekOffset }),
      })
      const data = await res.json()
      if (!res.ok) {
        notify(data.error || 'Invalid ICS URL', 'err')
        return
      }
      notify(data.message)
      await fetchDashboard(weekOffset)
    } catch {
      notify('Failed to sync timetable.', 'err')
    } finally {
      setSyncBusy(false)
    }
  }

  const handleAddExamPrep = async (examId: string) => {
    try {
      const res = await fetch('/api/exams', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId, addHours: 1 }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      notify(data.message)
      await fetchDashboard(weekOffset)
    } catch {
      notify('Failed to log exam prep.', 'err')
    }
  }

  const handleWaveFriend = async (friendId: string) => {
    try {
      const res = await fetch('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ friendId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      notify(data.message)
      await fetchDashboard(weekOffset)
    } catch {
      notify('Could not send wave.', 'err')
    }
  }

  const weekMeta = useMemo(() => getWeekMeta(weekOffset), [weekOffset])

  const sessions = dashboard?.sessions || []
  const tasks = dashboard?.tasks || []
  const subjects = dashboard?.subjects || []
  const goals = dashboard?.goals || []
  const studyLogs = dashboard?.studyLogs || []
  const notes = dashboard?.notes || []
  const decks = dashboard?.decks || []
  const mockQuestions = dashboard?.mockQuestions || []
  const mockTestAttempts = dashboard?.mockTestAttempts || []
  const revisionSheets = dashboard?.revisionSheets || []
  const doubts = dashboard?.doubts || []
  const gradeEntries = dashboard?.gradeEntries || []
  const exams = dashboard?.exams || []
  const friends = dashboard?.friends || []
  const groupTasks = dashboard?.groupTasks || []
  const groupNotes = dashboard?.groupNotes || []
  const resources = dashboard?.resources || []
  const groupDeadlines = dashboard?.groupDeadlines || []

  const todayFocusMinutes = dashboard?.todayFocusMinutes ?? 225
  const weeklyCompletedHours = dashboard?.weeklyCompletedHours ?? 20.5
  const weeklyTargetHours = dashboard?.weeklyTargetHours ?? 30
  const streakDays = dashboard?.streakDays ?? 14
  const importedSummary = dashboard?.importedSummary ?? { lectures: 14, labs: 4 }

  const filteredSessions = useMemo(() => {
    if (activePlanTab === 'classes') return sessions.filter(s => s.category === 'class')
    if (activePlanTab === 'study') return sessions.filter(s => s.category === 'study')
    if (activePlanTab === 'exam') return sessions.filter(s => s.category === 'exam')
    return sessions
  }, [sessions, activePlanTab])

  const weeklyProgressPct = Math.min(100, Math.round((weeklyCompletedHours / Math.max(1, weeklyTargetHours)) * 100))
  const primaryExam = exams[0]
  const examPct = primaryExam ? Math.min(100, Math.round((primaryExam.completedHours / primaryExam.targetHours) * 100)) : 80
  const todayDayIndex = (new Date().getDay() + 6) % 7
  const todayLabel = new Date().toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
  const weakTopicSuggestions = subjects.flatMap(subject =>
    subject.topics
      .filter(topic => topic.needsRevision || (topic.latestQuizScore !== undefined && topic.latestQuizScore < 70))
      .map(topic => `${subject.name}: ${topic.title}`)
  )
  const nextExam = [...exams].sort((a, b) => a.daysLeft - b.daysLeft)[0]
  const overdueTasks = tasks.filter(task =>
    task.status !== 'done' && task.deadline <= new Date().toISOString().slice(0, 10)
  )
  const prioritySuggestions = [
    ...(weakTopicSuggestions.slice(0, 2).map(topic => `Revise weak topic — ${topic}`)),
    ...(nextExam ? [`Prepare for ${nextExam.subject} — ${nextExam.daysLeft} day${nextExam.daysLeft === 1 ? '' : 's'} remaining`] : []),
    ...(overdueTasks.length > 0 ? [`Finish ${overdueTasks.length} due task${overdueTasks.length === 1 ? '' : 's'} before new study blocks`] : []),
  ].slice(0, 4)

  return (
    <div className="studytrack-site">
      <div className="study-background-graphic" aria-hidden="true">
        <span className="study-bg-grid" />
        <span className="study-bg-orb study-bg-orb-one" />
        <span className="study-bg-orb study-bg-orb-two" />
        <span className="study-bg-book">
          <i />
          <i />
        </span>
        <span className="study-bg-notes">A<br />B<br />C</span>
        <span className="study-bg-desk">
          <i className="study-bg-laptop" />
          <i className="study-bg-pencil" />
        </span>
      </div>

      {/* 1. NAVIGATION BAR */}
      <header className="st-navbar">
        <div className="st-nav-container">
          <Link href="/" className="st-brand" aria-label="Study Flow home">
            <span className="st-brand-logo">
              <CalendarDays size={20} strokeWidth={2.4} />
            </span>
            <span className="st-brand-name">
              Study<span className="st-brand-accent"> Flow</span>
            </span>
          </Link>

          <nav className="st-nav-links" aria-label="Workspace navigation">
            <Link
              href={WORKSPACE_PATHS.calendar}
              className={`nav-tab-link ${activeWorkspaceTab === 'calendar' ? 'active' : ''}`}
              aria-current={activeWorkspaceTab === 'calendar' ? 'page' : undefined}
              title="Timetable"
            >
              <Calendar size={17} />
              <span className="sidebar-nav-label">Timetable</span>
            </Link>
            <Link
              href={WORKSPACE_PATHS.tasks}
              className={`nav-tab-link ${activeWorkspaceTab === 'tasks' ? 'active' : ''}`}
              aria-current={activeWorkspaceTab === 'tasks' ? 'page' : undefined}
              title="Tasks & Reminders"
            >
              <CheckSquare size={17} />
              <span className="sidebar-nav-label">
                Tasks ({tasks.filter(t => t.status !== 'done').length})
              </span>
            </Link>
            <Link
              href={WORKSPACE_PATHS.subjects}
              className={`nav-tab-link ${activeWorkspaceTab === 'subjects' ? 'active' : ''}`}
              aria-current={activeWorkspaceTab === 'subjects' ? 'page' : undefined}
              title="Syllabus & Goals"
            >
              <BookMarked size={17} />
              <span className="sidebar-nav-label">Syllabus & Goals</span>
            </Link>
            <Link
              href={WORKSPACE_PATHS.focus}
              className={`nav-tab-link ${activeWorkspaceTab === 'focus' ? 'active' : ''}`}
              aria-current={activeWorkspaceTab === 'focus' ? 'page' : undefined}
              title="Focus & Spaced Repetition"
            >
              <Clock3 size={17} />
              <span className="sidebar-nav-label">Focus & Spaced Rep</span>
            </Link>
            <Link
              href={WORKSPACE_PATHS.notes}
              className={`nav-tab-link ${activeWorkspaceTab === 'notes' ? 'active' : ''}`}
              aria-current={activeWorkspaceTab === 'notes' ? 'page' : undefined}
              title="Notes, Flashcards & AI"
            >
              <BrainCircuit size={17} />
              <span className="sidebar-nav-label">Notes, Flashcards & AI</span>
            </Link>
            <Link
              href={WORKSPACE_PATHS.analytics}
              className={`nav-tab-link ${activeWorkspaceTab === 'analytics' ? 'active' : ''}`}
              aria-current={activeWorkspaceTab === 'analytics' ? 'page' : undefined}
              title="Analytics & Leaderboard"
            >
              <BarChart3 size={17} />
              <span className="sidebar-nav-label">Analytics</span>
            </Link>
            <Link
              href={WORKSPACE_PATHS.groups}
              className={`nav-tab-link ${activeWorkspaceTab === 'groups' ? 'active' : ''}`}
              aria-current={activeWorkspaceTab === 'groups' ? 'page' : undefined}
              title="Groups & Resources"
            >
              <Users size={17} />
              <span className="sidebar-nav-label">Groups & Resources</span>
            </Link>
          </nav>

          <div className="st-nav-actions">
            {user ? (
              <>
                <span className="st-user-pill sidebar-user-pill">
                  <UserCheck size={14} />
                  <span>{user.name}</span>
                  {user.plan === 'semester-pass-trial' && <span className="plan-mini-badge">PRO</span>}
                </span>
                <button
                  type="button"
                  className="st-btn-ghost"
                  onClick={handleLogout}
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut size={15} />
                  <span className="nav-action-label">Log out</span>
                </button>
                <button
                  type="button"
                  className="st-btn-primary"
                  onClick={() => setSessionModalOpen(true)}
                  aria-label="Log a study session"
                >
                  <Plus size={15} />
                  <span className="nav-action-label">Log Session</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="st-btn-ghost"
                  onClick={() => setAuthModal({ open: true, tab: 'login' })}
                  aria-label="Log in"
                >
                  <span className="nav-action-label">Log in</span>
                </button>
                <button
                  type="button"
                  className="st-btn-primary"
                  onClick={() => setAuthModal({ open: true, tab: 'signup' })}
                  aria-label="Get started for free"
                >
                  <span className="nav-action-label">Get Started Free</span>
                  <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {showMarketing && (
        <section className="welcome-page">
          <div className="welcome-layout">
            <div className="welcome-copy">
              <span className="welcome-eyebrow">
                <Sparkles size={15} /> Plan less. Learn more.
              </span>
              <h1 className="welcome-title">
                Learn at your pace.
                <span>Grow with confidence.</span>
              </h1>
              <p className="welcome-description">
                Build a clear study plan, prepare for exams with confidence, and turn every
                focused session into measurable progress.
              </p>
              <div className="welcome-actions">
                <Link href={WORKSPACE_PATHS.calendar} className="st-btn-primary st-btn-lg">
                  <CalendarDays size={18} />
                  <span>Open Study Planner</span>
                  <ArrowRight size={17} />
                </Link>
                <button
                  type="button"
                  className="st-btn-outline st-btn-lg"
                  onClick={() => {
                    if (user) setSessionModalOpen(true)
                    else setAuthModal({ open: true, tab: 'signup' })
                  }}
                >
                  {user ? 'Log a Study Session' : 'Create your account'}
                </button>
              </div>
              <div className="welcome-benefits">
                <span>
                  <CheckCircle2 size={16} /> Personal study plans
                </span>
                <span>
                  <CheckCircle2 size={16} /> Focus that adds up
                </span>
                <span>
                  <CheckCircle2 size={16} /> Progress in one place
                </span>
              </div>
              <blockquote className="welcome-quote">
                <span className="welcome-quote-mark" aria-hidden="true">“</span>
                <p>Success is the sum of small efforts, repeated day in and day out.</p>
                <cite>Robert Collier</cite>
              </blockquote>
            </div>

            <aside className="welcome-dashboard-card" aria-label="Study progress preview">
              <div className="welcome-card-heading">
                <div>
                  <span className="welcome-card-eyebrow">YOUR STUDY SNAPSHOT</span>
                  <h2>This week</h2>
                </div>
                <span className="welcome-on-track">
                  <span /> On track
                </span>
              </div>

              <div className="welcome-goal-card">
                <div className="welcome-goal-icon">
                  <Target size={19} />
                </div>
                <div className="welcome-goal-content">
                  <span>Weekly focus goal</span>
                  <strong>
                    {weeklyCompletedHours} <small>/ {weeklyTargetHours} hrs</small>
                  </strong>
                  <div className="welcome-goal-track">
                    <span style={{ width: `${weeklyProgressPct}%` }} />
                  </div>
                </div>
                <strong className="welcome-goal-percent">{weeklyProgressPct}%</strong>
              </div>

              <div className="welcome-metrics">
                <div className="welcome-metric-card">
                  <span className="welcome-metric-icon streak">
                    <Clock3 size={17} />
                  </span>
                  <span>Current streak</span>
                  <strong>{streakDays} days</strong>
                </div>
                <div className="welcome-metric-card">
                  <span className="welcome-metric-icon exam">
                    <CalendarDays size={17} />
                  </span>
                  <span>Next exam</span>
                  <strong>{primaryExam ? `${primaryExam.daysLeft} days` : 'Not set'}</strong>
                </div>
              </div>

              <div className="welcome-card-note">
                <CheckCircle2 size={17} />
                <span>Small, steady sessions make a big difference.</span>
              </div>
            </aside>
          </div>
        </section>
      )}

      {!showMarketing && <section
        id="planner-preview"
        className="st-planner-section workspace-page-enter"
        key={workspaceTab}
      >
        <div className="st-container">
          <div className="st-section-header">
            <span className="st-section-tag">Study Workspace</span>
            <h1 className="st-section-title">{WORKSPACE_TITLES[workspaceTab]}</h1>
            <p className="st-section-sub">
              {user
                ? `Signed in as ${user.name} — all changes are saved to your personal backend workspace.`
                : 'Using Demo Workspace — sign up or log in to keep your own private study data.'}
            </p>
          </div>

          <div className="st-planner-frame">
            {/* Window Topbar */}
            <div className="st-window-topbar">
              <div className="st-window-dots">
                <span className="dot dot-red" />
                <span className="dot dot-amber" />
                <span className="dot dot-green" />
              </div>

              <div className="st-window-title">
                <span>Study Flow · Week {weekMeta.weekNumber}</span>
              </div>

              <div className="st-window-actions">
                <span className="live-status-pill">
                  <span className="live-pulse" /> Personal Workspace
                </span>
              </div>
            </div>

            {/* Floating Top Stat Cards Row */}
            <div className="st-stat-cards-row">
              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap indigo">
                    <Clock3 size={17} />
                  </span>
                  <span className="stat-label">Today&apos;s Focus</span>
                </div>
                <div className="stat-number">{formatDurationHm(todayFocusMinutes)}</div>
                <div className="stat-foot positive">
                  <span>Synced to server</span>
                  <span className="pomo-pill">Pomodoro</span>
                </div>
              </div>

              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap amber">
                    <Flame size={17} />
                  </span>
                  <span className="stat-label">Study Streak</span>
                </div>
                <div className="stat-number">{streakDays} Days</div>
                <div className="stat-week-days">
                  <span className="day-checked">M</span>
                  <span className="day-checked">T</span>
                  <span className="day-checked">W</span>
                  <span className="day-checked">T</span>
                  <span className="day-checked current">F</span>
                  <span>S</span>
                  <span>S</span>
                </div>
              </div>

              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap emerald">
                    <Target size={17} />
                  </span>
                  <span className="stat-label">Weekly Target</span>
                </div>
                <div className="stat-number">
                  {weeklyCompletedHours} <small>/ {weeklyTargetHours} hrs</small>
                </div>
                <div className="stat-progress-bar">
                  <div className="progress-fill" style={{ width: `${weeklyProgressPct}%` }} />
                </div>
              </div>

              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap blue">
                    <Users size={17} />
                  </span>
                  <span className="stat-label">Friends Studying</span>
                </div>
                <div className="friends-avatars-list">
                  {friends.slice(0, 2).map(f => (
                    <div key={f.id} className="friend-item">
                      <div className={`friend-avatar ${f.avatarClass}`}>{f.initials}</div>
                      <div>
                        <strong>{f.shortName}</strong>
                        <small>{f.subject}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="priority-study-panel">
              <div className="priority-panel-head">
                <div>
                  <span className="priority-eyebrow">SMART PRIORITIES</span>
                  <h3>What to study today</h3>
                </div>
                {nextExam && (
                  <div className="exam-countdown">
                    <strong>{nextExam.daysLeft}</strong>
                    <span>days to {nextExam.subject}</span>
                  </div>
                )}
              </div>
              {prioritySuggestions.length > 0 ? (
                <ol className="priority-suggestions">
                  {prioritySuggestions.map((suggestion, index) => (
                    <li key={`${suggestion}-${index}`}>
                      <span>{index + 1}</span>
                      <p>{suggestion}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="priority-empty">No urgent topics or deadlines today. Keep your regular study plan.</p>
              )}
            </div>

            {/* TAB 1: WEEKLY CALENDAR */}
            {workspaceTab === 'calendar' && (
              <>
                <div className="st-planner-toolbar">
                  <div className="planner-dates-nav">
                    <button
                      className="nav-arrow-btn"
                      onClick={() => setWeekOffset(w => w - 1)}
                      title="Previous week"
                    >
                      ‹
                    </button>
                    <strong>{weekMeta.rangeLabel}</strong>
                    <button
                      className="nav-arrow-btn"
                      onClick={() => setWeekOffset(w => w + 1)}
                      title="Next week"
                    >
                      ›
                    </button>
                    <button
                      className="today-badge clickable"
                      onClick={() => setWeekOffset(0)}
                      title="Jump back to current week"
                    >
                      Today · {todayLabel}
                    </button>
                  </div>

                  <div className="planner-filter-pills">
                    <button
                      className={`filter-btn ${activePlanTab === 'all' ? 'active' : ''}`}
                      onClick={() => setActivePlanTab('all')}
                    >
                      All ({sessions.length})
                    </button>
                    <button
                      className={`filter-btn ${activePlanTab === 'classes' ? 'active' : ''}`}
                      onClick={() => setActivePlanTab('classes')}
                    >
                      Classes
                    </button>
                    <button
                      className={`filter-btn ${activePlanTab === 'study' ? 'active' : ''}`}
                      onClick={() => setActivePlanTab('study')}
                    >
                      Study
                    </button>
                    <button
                      className={`filter-btn ${activePlanTab === 'exam' ? 'active' : ''}`}
                      onClick={() => setActivePlanTab('exam')}
                    >
                      Exams
                    </button>
                  </div>

                  <button
                    className="st-btn-small-primary"
                    onClick={() => setSessionModalOpen(true)}
                  >
                    + Log Study Session
                  </button>
                </div>

                <div className="st-calendar-scroll-wrap">
                  <div className="st-calendar-grid">
                    <div className="grid-time-header">Time</div>
                    {DAY_NAMES.map((day, idx) => {
                      const isToday = weekOffset === 0 && idx === todayDayIndex
                      return (
                        <div key={day} className={`grid-day-header ${isToday ? 'is-today' : ''}`}>
                          <span>{day}</span> <strong>{weekMeta.dayNumbers[idx]}</strong>
                          {isToday && <span className="today-chip">TODAY</span>}
                        </div>
                      )
                    })}

                    {TIME_SLOTS.map(slot => (
                      <React.Fragment key={slot}>
                        <div className="grid-time-slot">{slot}</div>
                        {DAY_NAMES.map((_, dayIdx) => {
                          const isTodayCol = weekOffset === 0 && dayIdx === todayDayIndex
                          const cellSessions = filteredSessions.filter(
                            s => s.dayIndex === dayIdx && s.timeSlot === slot
                          )

                          return (
                            <div
                              key={`${slot}-${dayIdx}`}
                              className={`grid-cell ${isTodayCol ? 'current-day-cell' : ''} ${
                                cellSessions.length === 0 ? 'empty-cell' : ''
                              }`}
                            >
                              {cellSessions.map(ses => (
                                <div
                                  key={ses.id}
                                  onClick={() => handleToggleSessionComplete(ses)}
                                  className={`calendar-block ${ses.color} ${ses.inProgress ? 'is-active' : ''} ${
                                    ses.completed ? 'is-completed-block' : ''
                                  }`}
                                  title="Click to toggle completion"
                                >
                                  <div className="block-top-actions">
                                    {ses.inProgress && !ses.completed && (
                                      <span className="block-status-pill">IN PROGRESS</span>
                                    )}
                                    {ses.category === 'exam' && (
                                      <span className="block-exam-pill">EXAM</span>
                                    )}
                                    {ses.completed && (
                                      <span className="block-done-pill">
                                        <Check size={10} /> DONE
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      className="block-del-btn"
                                      onClick={e => handleDeleteSession(ses.id, e)}
                                      title="Delete session"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </div>
                                  <strong>{ses.title}</strong>
                                  <span>{ses.subtitle}</span>
                                </div>
                              ))}

                              {isTodayCol && slot === '09:00' && (
                                <div className="current-time-scrubber">
                                  <div className="scrubber-dot" />
                                  <div className="scrubber-line" />
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: TASKS & DEADLINE REMINDERS */}
            {workspaceTab === 'tasks' && (
              <TasksRemindersTab
                tasks={tasks}
                subjects={subjects}
                onRefresh={() => fetchDashboard(weekOffset)}
                notify={notify}
              />
            )}

            {/* TAB 3: SUBJECTS, SYLLABUS, GOALS & AUTO STUDY PLAN */}
            {workspaceTab === 'subjects' && (
              <SubjectsGoalsTab
                subjects={subjects}
                goals={goals}
                exams={exams}
                gradeEntries={gradeEntries}
                onRefresh={() => fetchDashboard(weekOffset)}
                onPlanGenerated={generatedWeekOffset => {
                  setWeekOffset(generatedWeekOffset)
                  router.push(WORKSPACE_PATHS.calendar)
                }}
                notify={notify}
              />
            )}

            {/* TAB 4: FOCUS TIMER, SESSION LOG & SPACED REPETITION */}
            {workspaceTab === 'focus' && (
              <FocusSpacedTab
                subjects={subjects}
                studyLogs={studyLogs}
                timerRunning={timerRunning}
                timerSeconds={timerSeconds}
                timerPhase={timerPhase}
                activeTimerMode={activeTimerMode}
                timerSubject={timerSubject}
                setTimerSubject={setTimerSubject}
                onToggleRun={() => setTimerRunning(r => !r)}
                onSwitchMode={switchTimerMode}
                onLogTimer={logTimerToBackend}
                onRefresh={() => fetchDashboard(weekOffset)}
                notify={notify}
              />
            )}

            {/* TAB 5: NOTES, FLASHCARDS & AI STUDY ASSISTANT */}
            {workspaceTab === 'notes' && (
              <NotesFlashcardsAiTab
                subjects={subjects}
                notes={notes}
                decks={decks}
                mockQuestions={mockQuestions}
                mockTestAttempts={mockTestAttempts}
                revisionSheets={revisionSheets}
                doubts={doubts}
                onRefresh={() => fetchDashboard(weekOffset)}
                notify={notify}
              />
            )}

            {/* TAB 6: ANALYTICS, INSIGHTS, BADGES & LEADERBOARD */}
            {workspaceTab === 'analytics' && dashboard && (
              <AnalyticsLeaderboardTab data={dashboard} />
            )}

            {/* TAB 7: STUDY GROUPS, RESOURCES & SHARED CALENDAR */}
            {workspaceTab === 'groups' && (
              <GroupsResourcesTab
                subjects={subjects}
                groupTasks={groupTasks}
                groupNotes={groupNotes}
                resources={resources}
                groupDeadlines={groupDeadlines}
                onRefresh={() => fetchDashboard(weekOffset)}
                notify={notify}
              />
            )}
          </div>
        </div>
      </section>}

      {showMarketing && (
        <section id="signup" className="st-closing-cta">
          <div className="st-container">
            <div className="st-cta-card">
              <div className="st-cta-glow" />
              <span className="st-cta-chip">Get Started Today</span>
              <h2 className="st-cta-headline">Ready to take control of your study week?</h2>
              <p className="st-cta-subhead">
                Join thousands of students who traded study stress for structured progress. Set up
                your timetable in under two minutes.
              </p>

              <div className="st-cta-buttons">
                <button
                  type="button"
                  className="st-btn-primary st-btn-lg"
                  onClick={() => {
                    if (user) setSessionModalOpen(true)
                    else setAuthModal({ open: true, tab: 'signup' })
                  }}
                >
                  <span>{user ? 'Open Session Logger' : 'Sign Up for Free'}</span>
                  <ArrowRight size={17} />
                </button>
                <Link href={WORKSPACE_PATHS.calendar} className="st-btn-ghost-dark st-btn-lg">
                  View Sample Timetable
                </Link>
              </div>

              <div className="st-cta-reassurance">
                <span>✓ Free forever basic features</span>
                <span>✓ No credit card required</span>
                <span>✓ Works on Web, Mac & Windows</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* AUTH MODAL */}
      {authModal.open && (
        <div className="st-modal-backdrop" onClick={() => setAuthModal({ ...authModal, open: false })}>
          <div className="st-modal-card" onClick={e => e.stopPropagation()}>
            <div className="st-modal-head">
              <h3>{authModal.tab === 'signup' ? 'Create your free account' : 'Welcome back'}</h3>
              <button
                type="button"
                className="st-modal-close"
                onClick={() => setAuthModal({ ...authModal, open: false })}
              >
                <X size={18} />
              </button>
            </div>

            <div className="st-modal-tabs">
              <button
                type="button"
                className={authModal.tab === 'signup' ? 'active' : ''}
                onClick={() => setAuthModal({ ...authModal, tab: 'signup' })}
              >
                Sign Up
              </button>
              <button
                type="button"
                className={authModal.tab === 'login' ? 'active' : ''}
                onClick={() => setAuthModal({ ...authModal, tab: 'login' })}
              >
                Log In
              </button>
            </div>

            <form className="st-modal-form" onSubmit={handleAuthSubmit}>
              {authModal.tab === 'signup' && (
                <label>
                  Full Name
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tina Sharma"
                    value={authName}
                    onChange={e => setAuthName(e.target.value)}
                  />
                </label>
              )}
              <label>
                Email Address
                <input
                  type="email"
                  required
                  placeholder="ananya@university.edu"
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  required
                  minLength={4}
                  placeholder="At least 4 characters"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                />
              </label>
              <button type="submit" className="st-btn-primary full-width" disabled={authBusy}>
                {authBusy
                  ? 'Please wait...'
                  : authModal.tab === 'signup'
                  ? 'Create Free Account'
                  : 'Log In'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* LOG STUDY SESSION MODAL */}
      {sessionModalOpen && (
        <div className="st-modal-backdrop" onClick={() => setSessionModalOpen(false)}>
          <div className="st-modal-card" onClick={e => e.stopPropagation()}>
            <div className="st-modal-head">
              <h3>Log Study Session</h3>
              <button type="button" className="st-modal-close" onClick={() => setSessionModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form className="st-modal-form" onSubmit={handleCreateSession}>
              <label>
                Session Title *
                <input
                  type="text"
                  required
                  placeholder="e.g. Algorithms Midterm Prep"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                />
              </label>
              <label>
                Subject
                <select value={newSubject} onChange={e => setNewSubject(e.target.value)}>
                  {subjects.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Notes / Room
                <input
                  type="text"
                  placeholder="e.g. Library 3F · 90m"
                  value={newSubtitle}
                  onChange={e => setNewSubtitle(e.target.value)}
                />
              </label>
              <div className="st-form-row-2">
                <label>
                  Type
                  <select
                    value={newCategory}
                    onChange={e => {
                      const cat = e.target.value as SessionCategory
                      setNewCategory(cat)
                      setNewColor(cat === 'class' ? 'class-indigo' : 'focus-emerald')
                    }}
                  >
                    <option value="study">Deep Focus</option>
                    <option value="class">Lecture / Lab</option>
                    <option value="exam">Exam</option>
                  </select>
                </label>
                <label>
                  Duration (min)
                  <input
                    type="number"
                    min={15}
                    max={240}
                    step={15}
                    value={newDuration}
                    onChange={e => setNewDuration(Number(e.target.value))}
                  />
                </label>
              </div>
              <div className="st-form-row-2">
                <label>
                  Day
                  <select value={newDay} onChange={e => setNewDay(Number(e.target.value))}>
                    {DAY_NAMES.map((d, i) => (
                      <option key={d} value={i}>
                        {d} {weekMeta.dayNumbers[i]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Time Slot
                  <select
                    value={newTime}
                    onChange={e => setNewTime(e.target.value as StudySession['timeSlot'])}
                  >
                    {TIME_SLOTS.map(t => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button type="submit" className="st-btn-primary full-width" disabled={sessionBusy}>
                {sessionBusy ? 'Saving...' : 'Add to Weekly Planner'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`st-toast ${toast.type === 'err' ? 'is-error' : ''}`}>
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  )
}
