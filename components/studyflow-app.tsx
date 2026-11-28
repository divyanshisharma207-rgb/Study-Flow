'use client'

import React, { useEffect, useMemo, useState } from 'react'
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
  Menu,
  X,
  Laptop,
  Check,
  LogOut,
  UserCheck,
  Hand,
  CheckSquare,
  BookMarked,
  BrainCircuit,
  BarChart3,
  Calendar,
  Moon,
  Sun,
  Maximize2,
  Minimize2,
  Printer,
  Download,
  Smartphone,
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

type WorkspaceTab = 'calendar' | 'tasks' | 'subjects' | 'focus' | 'notes' | 'analytics' | 'groups'

function getWeekMeta(weekOffset: number) {
  const baseMonday = new Date(2026, 10, 24)
  baseMonday.setDate(baseMonday.getDate() + weekOffset * 7)

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(baseMonday)
    d.setDate(baseMonday.getDate() + i)
    return d
  })

  const fmtShort = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  return {
    weekNumber: 8 + weekOffset,
    rangeLabel: `${fmtShort(dates[0])} – ${fmtShort(dates[6])}, ${dates[6].getFullYear()}`,
    dayNumbers: dates.map(d => d.getDate()),
  }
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

export default function StudyTrackLandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('calendar')
  const [activePlanTab, setActivePlanTab] = useState<'all' | 'classes' | 'study' | 'exam'>('all')
  const [weekOffset, setWeekOffset] = useState(0)

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null)
  const [user, setUser] = useState<UserAccount | null>(null)
  const [icsUrl, setIcsUrl] = useState('https://portal.university.edu/calendar/export.ics')
  const [isLoading, setIsLoading] = useState(true)

  const [activeTimerMode, setActiveTimerMode] = useState<'pomodoro' | 'open'>('pomodoro')
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerSeconds, setTimerSeconds] = useState(25 * 60)
  const [timerSubject, setTimerSubject] = useState('DSA & Algorithms')

  // Dark mode, Focus Mode, PWA & Google Calendar Sync
  const [darkMode, setDarkMode] = useState(false)
  const [focusMode, setFocusMode] = useState(false)
  const [focusTaskId, setFocusTaskId] = useState('')
  const [googleModalOpen, setGoogleModalOpen] = useState(false)
  const [googleEmail, setGoogleEmail] = useState('student@gmail.com')
  const [googleBusy, setGoogleBusy] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<{ prompt: () => Promise<void> } | null>(null)

  const [toast, setToast] = useState<{ text: string; type?: 'ok' | 'err' } | null>(null)
  const [authModal, setAuthModal] = useState<{
    open: boolean
    tab: 'login' | 'signup'
    pendingPlan?: 'free' | 'semester-pass-trial'
  }>({
    open: false,
    tab: 'signup',
  })
  const [sessionModalOpen, setSessionModalOpen] = useState(false)
  const [infoModal, setInfoModal] = useState<{
    open: boolean
    title: string
    body: string
    showContact?: boolean
  }>({
    open: false,
    title: '',
    body: '',
  })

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

  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactMessage, setContactMessage] = useState('')
  const [contactBusy, setContactBusy] = useState(false)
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

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('studytrack-theme')
      if (savedTheme === 'dark') setDarkMode(true)
    } catch {
      // ignore
    }

    if (typeof window !== 'undefined') {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(() => {})
      }
      const onBeforeInstall = (e: Event) => {
        e.preventDefault()
        setInstallPrompt(e as unknown as { prompt: () => Promise<void> })
      }
      window.addEventListener('beforeinstallprompt', onBeforeInstall)
      return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall)
    }
  }, [])

  const toggleDarkMode = () => {
    setDarkMode(prev => {
      const next = !prev
      try {
        localStorage.setItem('studytrack-theme', next ? 'dark' : 'light')
      } catch {
        // ignore
      }
      return next
    })
  }

  const handleInstallPwa = async () => {
    if (installPrompt) {
      await installPrompt.prompt()
      setInstallPrompt(null)
      return
    }
    openInfo(
      'Install Study-Track App (PWA)',
      'On Chrome/Edge: click the Install icon in the address bar. On iOS Safari: tap Share → "Add to Home Screen". Study-Track runs offline-ready as an installable app!'
    )
  }

  const handleExportPdf = () => {
    setWorkspaceTab('calendar')
    window.setTimeout(() => {
      window.print()
    }, 150)
  }

  const handleGoogleSync = async (e: React.FormEvent) => {
    e.preventDefault()
    setGoogleBusy(true)
    try {
      const res = await fetch('/api/timetable/google-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ calendarEmail: googleEmail, weekOffset }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Google sync failed', 'err')
      notify(data.message)
      setGoogleModalOpen(false)
      await fetchDashboard(weekOffset)
    } catch {
      notify('Google Calendar sync failed.', 'err')
    } finally {
      setGoogleBusy(false)
    }
  }

  const handleCompleteFocusTask = async () => {
    const activeTask =
      tasks.find(t => t.id === focusTaskId) || tasks.find(t => t.status !== 'done')
    if (activeTask) {
      await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: activeTask.id, status: 'done' }),
      })
    }
    await logTimerToBackend()
    setFocusMode(false)
  }

  useEffect(() => {
    if (!timerRunning) return
    const id = window.setInterval(() => {
      setTimerSeconds(prev => {
        if (activeTimerMode === 'pomodoro') {
          if (prev <= 1) {
            setTimerRunning(false)
            logTimerToBackend(25)
            return 25 * 60
          }
          return prev - 1
        }
        return prev + 1
      })
    }, 1000)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerRunning, activeTimerMode])

  const switchTimerMode = (mode: 'pomodoro' | 'open') => {
    setTimerRunning(false)
    setActiveTimerMode(mode)
    setTimerSeconds(mode === 'pomodoro' ? 25 * 60 : 0)
  }

  const logTimerToBackend = async (explicitMinutes?: number) => {
    const minutesToLog =
      explicitMinutes ??
      (activeTimerMode === 'pomodoro'
        ? Math.max(1, Math.round((25 * 60 - timerSeconds) / 60) || 25)
        : Math.max(1, Math.round(timerSeconds / 60) || 15))

    try {
      const res = await fetch('/api/timer/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          minutes: minutesToLog,
          subject: timerSubject,
          mode: activeTimerMode,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      notify(data.message)
      setTimerRunning(false)
      setTimerSeconds(activeTimerMode === 'pomodoro' ? 25 * 60 : 0)
      await fetchDashboard(weekOffset)
    } catch {
      notify('Failed to log focus session.', 'err')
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

      if (authModal.pendingPlan) {
        await handleSelectPlan(authModal.pendingPlan, true)
      }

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

  const handleSelectPlan = async (plan: 'free' | 'semester-pass-trial', skipAuthRedirect = false) => {
    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (res.status === 401 && !skipAuthRedirect) {
        setAuthModal({ open: true, tab: 'signup', pendingPlan: plan })
        notify('Create a free account to activate your selected plan.')
        return
      }
      if (!res.ok) throw new Error(data.error)
      setUser(data.user)
      notify(data.message)
    } catch {
      notify('Could not update plan.', 'err')
    }
  }

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setContactBusy(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          topic: infoModal.title,
          message: contactMessage,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        notify(data.error || 'Please complete all fields.', 'err')
        return
      }
      notify(data.message)
      setContactName('')
      setContactEmail('')
      setContactMessage('')
      setInfoModal({ open: false, title: '', body: '' })
    } catch {
      notify('Failed to send message.', 'err')
    } finally {
      setContactBusy(false)
    }
  }

  const handleResetDemo = async () => {
    try {
      const res = await fetch(`/api/dashboard?weekOffset=${weekOffset}`, { method: 'DELETE' })
      const data: DashboardPayload = await res.json()
      setDashboard(data)
      setUser(data.user)
      notify('Workspace reset to defaults.')
    } catch {
      notify('Failed to reset demo.', 'err')
    }
  }

  const openInfo = (title: string, body: string, showContact = false) => {
    setInfoModal({ open: true, title, body, showContact })
  }

  const weekMeta = useMemo(() => getWeekMeta(weekOffset), [weekOffset])

  const sessions = dashboard?.sessions || []
  const tasks = dashboard?.tasks || []
  const subjects = dashboard?.subjects || []
  const goals = dashboard?.goals || []
  const studyLogs = dashboard?.studyLogs || []
  const notes = dashboard?.notes || []
  const decks = dashboard?.decks || []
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

  const jumpToTab = (tab: WorkspaceTab) => {
    setWorkspaceTab(tab)
    setMobileMenuOpen(false)
    document.getElementById('planner-preview')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className={`studytrack-site ${darkMode ? 'dark-mode' : ''}`}>
      {/* 1. NAVIGATION BAR */}
      <header className="st-navbar">
        <div className="st-nav-container">
          <a href="#" className="st-brand">
            <span className="st-brand-logo">
              <CalendarDays size={20} strokeWidth={2.4} />
            </span>
            <span className="st-brand-name">
              Study<span className="st-brand-accent">-Track</span>
            </span>
          </a>

          <nav className="st-nav-links">
            <button type="button" className="nav-tab-link" onClick={() => jumpToTab('calendar')}>
              Calendar
            </button>
            <button type="button" className="nav-tab-link" onClick={() => jumpToTab('tasks')}>
              Tasks ({tasks.filter(t => t.status !== 'done').length})
            </button>
            <button type="button" className="nav-tab-link" onClick={() => jumpToTab('subjects')}>
              Syllabus & Goals
            </button>
            <button type="button" className="nav-tab-link" onClick={() => jumpToTab('notes')}>
              Notes & AI
            </button>
            <button type="button" className="nav-tab-link" onClick={() => jumpToTab('analytics')}>
              Analytics
            </button>
            <button type="button" className="nav-tab-link" onClick={() => jumpToTab('groups')}>
              Groups
            </button>
          </nav>

          <div className="st-nav-actions">
            <button
              type="button"
              className="st-icon-pill-btn"
              onClick={toggleDarkMode}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              type="button"
              className="st-icon-pill-btn"
              onClick={() => setFocusMode(true)}
              title="Enter Distraction-Free Focus Mode"
            >
              <Maximize2 size={14} />
              <span className="hide-sm">Focus</span>
            </button>
            <button
              type="button"
              className="st-icon-pill-btn"
              onClick={handleInstallPwa}
              title="Install as App (PWA)"
            >
              <Smartphone size={14} />
              <span className="hide-sm">Install</span>
            </button>
            {user ? (
              <>
                <span className="st-user-pill">
                  <UserCheck size={14} />
                  <span>{user.name}</span>
                  {user.plan === 'semester-pass-trial' && <span className="plan-mini-badge">PRO</span>}
                </span>
                <button className="st-btn-ghost" onClick={handleLogout} title="Log out">
                  <LogOut size={15} />
                  <span>Log out</span>
                </button>
                <button className="st-btn-primary" onClick={() => setSessionModalOpen(true)}>
                  <Plus size={15} />
                  <span>Log Session</span>
                </button>
              </>
            ) : (
              <>
                <button
                  className="st-btn-ghost"
                  onClick={() => setAuthModal({ open: true, tab: 'login' })}
                >
                  Log in
                </button>
                <button
                  className="st-btn-primary"
                  onClick={() => setAuthModal({ open: true, tab: 'signup' })}
                >
                  <span>Get Started Free</span>
                  <ArrowRight size={15} />
                </button>
              </>
            )}
            <button
              className="st-mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="st-mobile-menu">
            <a href="#planner-preview" onClick={() => jumpToTab('calendar')}>
              Calendar & Timetable
            </a>
            <a href="#planner-preview" onClick={() => jumpToTab('tasks')}>
              Tasks & Reminders
            </a>
            <a href="#planner-preview" onClick={() => jumpToTab('subjects')}>
              Subjects, Syllabus & Goals
            </a>
            <a href="#planner-preview" onClick={() => jumpToTab('focus')}>
              Focus Timer & Spaced Repetition
            </a>
            <a href="#planner-preview" onClick={() => jumpToTab('notes')}>
              Notes, Flashcards & AI
            </a>
            <a href="#planner-preview" onClick={() => jumpToTab('analytics')}>
              Analytics & Leaderboard
            </a>
            <a href="#planner-preview" onClick={() => jumpToTab('groups')}>
              Study Groups & Resources
            </a>
            <div className="st-mobile-cta">
              <button
                className="st-btn-primary full-width"
                onClick={() => {
                  setMobileMenuOpen(false)
                  if (user) setSessionModalOpen(true)
                  else setAuthModal({ open: true, tab: 'signup' })
                }}
              >
                {user ? '+ Log Study Session' : 'Get Started Free'}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION */}
      <section className="st-hero-section">
        <div className="st-hero-glow" />
        <div className="st-container st-hero-content">
          <div className="st-announcement-chip">
            <span className="chip-badge">All-in-One</span>
            <span>Tasks, Syllabus, Pomodoro, Flashcards, AI Assistant & Study Groups</span>
            <Sparkles size={14} className="chip-icon" />
          </div>

          <h1 className="st-hero-headline">
            Stop guessing. <br className="hidden-mobile" />
            <span className="st-gradient-text">Start tracking.</span>
          </h1>

          <p className="st-hero-subhead">
            Import your timetable, track syllabus completion, generate AI study plans, review
            flashcards with spaced repetition, and collaborate with your study group.
          </p>

          <div className="st-hero-actions">
            <button
              className="st-btn-primary st-btn-lg"
              onClick={() => {
                if (user) setSessionModalOpen(true)
                else setAuthModal({ open: true, tab: 'signup' })
              }}
            >
              <span>{user ? 'Log a Study Session' : 'Start Planning for Free'}</span>
              <ArrowRight size={17} />
            </button>
            <a href="#planner-preview" className="st-btn-outline st-btn-lg">
              <Play size={15} fill="currentColor" />
              <span>Open Study Workspace</span>
            </a>
          </div>

          <div className="st-hero-trust-bar">
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald" />
              <span>Personal user accounts</span>
            </div>
            <div className="trust-divider" />
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald" />
              <span>Auto-reschedule & AI study plans</span>
            </div>
            <div className="trust-divider" />
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald" />
              <span>Free forever basic plan</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FULL-STACK STUDY WORKSPACE */}
      <section id="planner-preview" className="st-planner-section">
        <div className="st-container">
          <div className="st-section-header">
            <span className="st-section-tag">Interactive Workspace</span>
            <h2 className="st-section-title">Your complete student command center.</h2>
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
                <span>Study-Track · Week {weekMeta.weekNumber}: Fall Semester 2026</span>
              </div>

              <div className="st-window-actions">
                <span className="live-status-pill">
                  <span className="live-pulse" /> {isLoading ? 'Syncing...' : user ? user.name : 'Live Backend'}
                </span>
              </div>
            </div>

            {/* Workspace Navigation Tabs */}
            <div className="ws-tabs-bar">
              <button
                type="button"
                className={`ws-tab-btn ${workspaceTab === 'calendar' ? 'active' : ''}`}
                onClick={() => setWorkspaceTab('calendar')}
              >
                <Calendar size={15} /> Timetable
              </button>
              <button
                type="button"
                className={`ws-tab-btn ${workspaceTab === 'tasks' ? 'active' : ''}`}
                onClick={() => setWorkspaceTab('tasks')}
              >
                <CheckSquare size={15} /> Tasks & Reminders
              </button>
              <button
                type="button"
                className={`ws-tab-btn ${workspaceTab === 'subjects' ? 'active' : ''}`}
                onClick={() => setWorkspaceTab('subjects')}
              >
                <BookMarked size={15} /> Syllabus, Goals & Auto-Plan
              </button>
              <button
                type="button"
                className={`ws-tab-btn ${workspaceTab === 'focus' ? 'active' : ''}`}
                onClick={() => setWorkspaceTab('focus')}
              >
                <Clock3 size={15} /> Focus & Spaced Rep
              </button>
              <button
                type="button"
                className={`ws-tab-btn ${workspaceTab === 'notes' ? 'active' : ''}`}
                onClick={() => setWorkspaceTab('notes')}
              >
                <BrainCircuit size={15} /> Notes, Flashcards & AI
              </button>
              <button
                type="button"
                className={`ws-tab-btn ${workspaceTab === 'analytics' ? 'active' : ''}`}
                onClick={() => setWorkspaceTab('analytics')}
              >
                <BarChart3 size={15} /> Analytics & Leaderboard
              </button>
              <button
                type="button"
                className={`ws-tab-btn ${workspaceTab === 'groups' ? 'active' : ''}`}
                onClick={() => setWorkspaceTab('groups')}
              >
                <Users size={15} /> Groups & Resources
              </button>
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
                <div className="stat-number">{streakDays} Days 🔥</div>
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
                      Today is Fri 28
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

                  <div className="cal-action-group">
                    <button
                      type="button"
                      className="st-btn-outline-sm"
                      onClick={() => setGoogleModalOpen(true)}
                      title="Sync with Google Calendar"
                    >
                      <Calendar size={13} /> Google Sync
                    </button>
                    <button
                      type="button"
                      className="st-btn-outline-sm"
                      onClick={handleExportPdf}
                      title="Export Timetable as PDF"
                    >
                      <Printer size={13} /> Export PDF
                    </button>
                    <button
                      type="button"
                      className="st-btn-outline-sm"
                      onClick={() => setFocusMode(true)}
                      title="Hide everything except current task"
                    >
                      <Maximize2 size={13} /> Focus Mode
                    </button>
                    <button
                      className="st-btn-small-primary"
                      onClick={() => setSessionModalOpen(true)}
                    >
                      + Log Study Session
                    </button>
                  </div>
                </div>

                <div className="st-calendar-scroll-wrap">
                  <div className="st-calendar-grid">
                    <div className="grid-time-header">Time</div>
                    {DAY_NAMES.map((day, idx) => {
                      const isToday = weekOffset === 0 && idx === 4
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
                          const isTodayCol = weekOffset === 0 && dayIdx === 4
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
                onRefresh={() => fetchDashboard(weekOffset)}
                onPlanGenerated={() => setWorkspaceTab('calendar')}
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
      </section>

      {/* 4. SEMESTER JOURNEY SECTION */}
      <section id="semester-journey" className="st-journey-section">
        <div className="st-container">
          <div className="st-section-header">
            <span className="st-section-tag">Semester Journey</span>
            <h2 className="st-section-title">Built for how students actually study.</h2>
            <p className="st-section-sub">
              From the first week of lectures to final exam week, Study-Track keeps you organized and
              ahead of deadlines.
            </p>
          </div>

          <div className="st-features-grid">
            {/* Feature 1: Timetable Import */}
            <div className="st-feature-card">
              <div className="feature-text-block">
                <span className="feature-step-num">01</span>
                <h3>Instant Timetable Import</h3>
                <p>
                  Paste your university ICS calendar link or sync directly with Google Calendar,
                  Apple Calendar, or Outlook. All lectures, labs, and tutorials drop onto your
                  schedule in two clicks.
                </p>
                <ul className="feature-checklist">
                  <li>
                    <Check size={14} className="text-emerald" /> Auto-updates when classes change
                  </li>
                  <li>
                    <Check size={14} className="text-emerald" /> Distinguishes lectures from study
                    blocks
                  </li>
                </ul>
              </div>

              <div className="feature-mock-illustration">
                <div className="mock-dialog">
                  <div className="mock-dialog-header">
                    <strong>Import University Timetable</strong>
                    <span className="badge-ics">ICS Link</span>
                  </div>
                  <div className="mock-input-row">
                    <input
                      type="url"
                      className="input-mock-url-field"
                      value={icsUrl}
                      onChange={e => setIcsUrl(e.target.value)}
                      placeholder="https://portal.university.edu/calendar/export.ics"
                    />
                    <button
                      type="button"
                      className="btn-mock-sync"
                      onClick={handleIcsSync}
                      disabled={syncBusy}
                    >
                      {syncBusy ? 'Syncing...' : 'Sync'}
                    </button>
                  </div>
                  <div className="mock-sync-result">
                    <div className="sync-chip green">
                      <CheckCircle2 size={13} />
                      <span>{importedSummary.lectures} weekly lectures synced</span>
                    </div>
                    <div className="sync-chip blue">
                      <CheckCircle2 size={13} />
                      <span>{importedSummary.labs} lab sessions added</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 2: Focus Timer */}
            <div className="st-feature-card">
              <div className="feature-text-block">
                <span className="feature-step-num">02</span>
                <h3>Distraction-Free Focus Timer</h3>
                <p>
                  Track study blocks with flexible open-ended tracking or customized Pomodoro
                  intervals. Every session logs hours directly toward the chosen subject, creating
                  real data you can trust.
                </p>
                <div className="timer-mode-toggle">
                  <button
                    className={`toggle-pill ${activeTimerMode === 'pomodoro' ? 'active' : ''}`}
                    onClick={() => switchTimerMode('pomodoro')}
                  >
                    Pomodoro (25/5)
                  </button>
                  <button
                    className={`toggle-pill ${activeTimerMode === 'open' ? 'active' : ''}`}
                    onClick={() => switchTimerMode('open')}
                  >
                    Stopwatch Mode
                  </button>
                </div>
              </div>

              <div className="feature-mock-illustration">
                <div className="mock-timer-card">
                  <div className="timer-ring-mock">
                    <div className="timer-inner">
                      <strong>{formatClock(timerSeconds)}</strong>
                      <span>{timerRunning ? `Focusing on ${timerSubject}...` : `Ready · ${timerSubject}`}</span>
                    </div>
                  </div>
                  <div className="timer-controls-mock">
                    <button
                      type="button"
                      className="btn-timer-action"
                      onClick={() => setTimerRunning(r => !r)}
                    >
                      {timerRunning ? (
                        <>
                          <Pause size={13} /> Pause
                        </>
                      ) : (
                        <>
                          <Play size={13} fill="currentColor" /> Start Session
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn-timer-quiet"
                      onClick={() => logTimerToBackend()}
                    >
                      <RotateCcw size={13} /> Log & Reset
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 3: Friend Accountability */}
            <div className="st-feature-card">
              <div className="feature-text-block">
                <span className="feature-step-num">03</span>
                <h3>Friend Accountability & Streaks</h3>
                <p>
                  Studying is easier together. See when your friends are studying, share streak
                  milestones, and keep each other accountable during tough exam weeks without
                  toxic pressure.
                </p>
                <ul className="feature-checklist">
                  <li>
                    <Check size={14} className="text-emerald" /> Live study status badges
                  </li>
                  <li>
                    <Check size={14} className="text-emerald" /> Shared streaks & weekly milestones
                  </li>
                </ul>
              </div>

              <div className="feature-mock-illustration">
                <div className="mock-friends-feed">
                  <div className="feed-header">
                    <strong>Study Circle Activity</strong>
                    <span className="live-dot-green">● {friends.length + 1} studying</span>
                  </div>
                  {friends.slice(0, 2).map(f => (
                    <div key={f.id} className="feed-row">
                      <div className={`friend-badge ${f.avatarClass === 'a1' ? 'b1' : 'b2'}`}>
                        {f.initials}
                      </div>
                      <div className="feed-meta">
                        <strong>{f.name}</strong>
                        <span>{f.statusText}</span>
                      </div>
                      <button
                        type="button"
                        className={`wave-btn ${f.nudged ? 'waved' : ''}`}
                        onClick={() => handleWaveFriend(f.id)}
                      >
                        <Hand size={12} /> {f.nudged ? 'Waved!' : `${f.streakDays}d 🔥`}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Feature 4: Exam Readiness */}
            <div className="st-feature-card">
              <div className="feature-text-block">
                <span className="feature-step-num">04</span>
                <h3>Exam Countdown & Pacing Readiness</h3>
                <p>
                  Set your midterm and final exam dates with target hours. Study-Track computes
                  exactly how many hours per week you need per subject, so you never get caught
                  cramming at 3 AM.
                </p>
                <ul className="feature-checklist">
                  <li>
                    <Check size={14} className="text-emerald" /> Dynamic weekly hours pacing
                  </li>
                  <li>
                    <Check size={14} className="text-emerald" /> Countdown alerts for high-weight tests
                  </li>
                </ul>
              </div>

              <div className="feature-mock-illustration">
                {primaryExam && (
                  <div className="mock-exam-card">
                    <div className="exam-card-head">
                      <div>
                        <span className="exam-subject-tag">{primaryExam.subject}</span>
                        <h4>{primaryExam.title}</h4>
                      </div>
                      <div className="countdown-box">
                        <strong>{primaryExam.daysLeft}</strong>
                        <small>Days left</small>
                      </div>
                    </div>
                    <div className="pacing-track-area">
                      <div className="pacing-label">
                        <span>Course Prep Target</span>
                        <strong>
                          {primaryExam.completedHours} / {primaryExam.targetHours} hrs ({examPct}%)
                        </strong>
                      </div>
                      <div className="stat-progress-bar">
                        <div className="progress-fill emerald" style={{ width: `${examPct}%` }} />
                      </div>
                      <div className="pacing-sub">
                        <span>Suggested: {Math.max(1, Math.ceil((primaryExam.targetHours - primaryExam.completedHours) / Math.max(1, primaryExam.daysLeft)))}h/day</span>
                        <button
                          type="button"
                          className="btn-exam-log"
                          onClick={() => handleAddExamPrep(primaryExam.id)}
                        >
                          + Log 1h Prep
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Feature 5: Monthly Progress & Deficit Alerts */}
            <div className="st-feature-card full-span">
              <div className="feature-text-block">
                <span className="feature-step-num">05</span>
                <h3>Monthly Analytics & Deficit Alerts</h3>
                <p>
                  Get clear breakdowns of your study habits. Spot neglected subjects before they
                  hurt your grade, discover your peak focus times, and celebrate your monthly wins.
                </p>
              </div>

              <div className="feature-mock-illustration chart-span">
                <div className="mock-analytics-grid">
                  <div className="analytics-summary">
                    <span className="analytics-eyebrow">THIS MONTH</span>
                    <strong>{(100 + weeklyCompletedHours).toFixed(1)} hrs</strong>
                    <span className="trend-good">+14.2% vs last month</span>
                  </div>

                  <div className="analytics-bars-mock">
                    <div className="bar-col">
                      <div className="bar-fill" style={{ height: '78%' }} />
                      <span>CS 301</span>
                    </div>
                    <div className="bar-col">
                      <div className="bar-fill emerald" style={{ height: `${Math.min(95, examPct)}%` }} />
                      <span>DBMS</span>
                    </div>
                    <div className="bar-col">
                      <div className="bar-fill amber" style={{ height: '48%' }} />
                      <span>OS</span>
                    </div>
                    <div className="bar-col">
                      <div className="bar-fill rose" style={{ height: '88%' }} />
                      <span>Web Dev</span>
                    </div>
                    <div className="bar-col">
                      <div className="bar-fill cyan" style={{ height: '55%' }} />
                      <span>Math</span>
                    </div>
                  </div>

                  <div className="deficit-alert-box">
                    <span className="alert-dot" />
                    <div>
                      <strong>Peak Window: {dashboard?.analytics.peakTimeOfDay || 'Morning'}</strong>
                      <p>All core courses meet weekly minimum thresholds.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRICING SECTION */}
      <section id="pricing" className="st-pricing-section">
        <div className="st-container">
          <div className="st-section-header">
            <span className="st-section-tag">Simple Pricing</span>
            <h2 className="st-section-title">Free for students. Always.</h2>
            <p className="st-section-sub">
              Enjoy all core planning, timetable sync, and focus tracking features completely free.
              Upgrade only if you want deep analytics and AI recommendations.
            </p>
          </div>

          <div className="st-pricing-grid">
            <div className="st-pricing-card featured-free">
              <div className="pricing-badge">
                {user?.plan === 'free' ? 'Current Plan' : 'Popular with Students'}
              </div>
              <h3>Free Forever</h3>
              <p>Everything you need to master your semester timetable and daily study schedule.</p>
              <div className="price-tag">
                <span className="amount">$0</span>
                <span className="period">/ forever</span>
              </div>
              <ul className="pricing-features">
                <li>
                  <Check size={16} className="text-emerald" /> Full weekly planner & calendar
                </li>
                <li>
                  <Check size={16} className="text-emerald" /> University timetable ICS import
                </li>
                <li>
                  <Check size={16} className="text-emerald" /> Focus timer (Pomodoro & stopwatch)
                </li>
                <li>
                  <Check size={16} className="text-emerald" /> Study streaks & session logging
                </li>
                <li>
                  <Check size={16} className="text-emerald" /> Friend accountability & activity
                </li>
              </ul>
              <button
                type="button"
                className="st-btn-primary full-width"
                onClick={() => handleSelectPlan('free')}
              >
                {user?.plan === 'free' ? 'Active Plan ✓' : 'Get Started Free'}
              </button>
              <span className="pricing-subtext">No credit card required</span>
            </div>

            <div className="st-pricing-card">
              <h3>Semester Pass</h3>
              <p>Advanced course pacing, deficit alerts, and AI exam planning for ambitious students.</p>
              <div className="price-tag">
                <span className="amount">$9.99</span>
                <span className="period">/ 90-day pass</span>
              </div>
              <ul className="pricing-features">
                <li>
                  <Check size={16} className="text-indigo" /> <strong>All Free features</strong>
                </li>
                <li>
                  <Check size={16} className="text-indigo" /> Advanced exam countdown & pacing
                </li>
                <li>
                  <Check size={16} className="text-indigo" /> Subject deficit & neglect warnings
                </li>
                <li>
                  <Check size={16} className="text-indigo" /> AI study schedule recommendations
                </li>
                <li>
                  <Check size={16} className="text-indigo" /> Priority cross-device cloud sync
                </li>
              </ul>
              <button
                type="button"
                className="st-btn-outline full-width"
                onClick={() => handleSelectPlan('semester-pass-trial')}
              >
                {user?.plan === 'semester-pass-trial' ? '14-Day Trial Active ✓' : 'Start 14-Day Free Trial'}
              </button>
              <span className="pricing-subtext">One-time payment • No auto-renewal</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CLOSING CALL TO ACTION */}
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
              <a href="#planner-preview" className="st-btn-ghost-dark st-btn-lg">
                View Sample Timetable
              </a>
            </div>

            <div className="st-cta-reassurance">
              <span>✓ Free forever basic features</span>
              <span>✓ No credit card required</span>
              <span>✓ Works on Web, Mac & Windows</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="st-footer">
        <div className="st-container st-footer-grid">
          <div className="st-footer-brand-col">
            <a href="#" className="st-brand">
              <span className="st-brand-logo">
                <CalendarDays size={18} strokeWidth={2.4} />
              </span>
              <span className="st-brand-name">
                Study<span className="st-brand-accent">-Track</span>
              </span>
            </a>
            <p className="st-footer-desc">
              The smart study planner and focus tracker designed to help students stop guessing and
              start making steady progress every semester.
            </p>
            <div className="st-footer-apps">
              <span className="app-badge">
                <Laptop size={14} /> Web, macOS & Windows
              </span>
            </div>
          </div>

          <div className="st-footer-links-col">
            <h4>Product</h4>
            <a href="#planner-preview" onClick={() => setWorkspaceTab('calendar')}>Weekly Planner</a>
            <a href="#planner-preview" onClick={() => setWorkspaceTab('tasks')}>Task Manager</a>
            <a href="#planner-preview" onClick={() => setWorkspaceTab('focus')}>Focus Timer</a>
            <a href="#planner-preview" onClick={() => setWorkspaceTab('notes')}>Notes & AI</a>
            <a href="#planner-preview" onClick={() => setWorkspaceTab('groups')}>Study Groups</a>
          </div>

          <div className="st-footer-links-col">
            <h4>Pricing & Plans</h4>
            <a href="#pricing">Free Forever</a>
            <a href="#pricing">Semester Pass</a>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'Student Discounts',
                  'All core planning features are $0 forever. Verify a .edu university email to receive 40% off the 90-day Semester Pass.'
                )
              }
            >
              Student Discounts
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'Campus & University Licensing',
                  'Looking to roll out Study-Track for your student cohort or tutoring center? Reach out below and we will set up a campus workspace.',
                  true
                )
              }
            >
              Enterprise & Campus
            </button>
          </div>

          <div className="st-footer-links-col">
            <h4>Resources & Help</h4>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'Help Center',
                  'Need help importing classes, tracking study blocks, or adjusting weekly goals? Send us a message directly below.',
                  true
                )
              }
            >
              Help Center
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'How to Import ICS',
                  'Copy your .ics export link from Canvas, Google Calendar, or your university portal, paste it into Step 01 above, and click Sync.'
                )
              }
            >
              How to Import ICS
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'Pomodoro Technique',
                  'Work with full focus for 25 minutes, then take a 5-minute break. Use the Focus Timer tab to log intervals directly to any subject.'
                )
              }
            >
              Pomodoro Technique
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'Student Blog',
                  'Weekly evidence-backed guides on spaced repetition, exam pacing without burnout, and building sustainable study streaks.'
                )
              }
            >
              Student Blog
            </button>
          </div>

          <div className="st-footer-links-col">
            <h4>Legal</h4>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'Privacy Policy',
                  'Study-Track stores each user’s timetable, tasks, notes, and focus logs separately. We never sell student data or show ads.'
                )
              }
            >
              Privacy Policy
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'Terms of Service',
                  'Study-Track is provided for personal academic planning. You retain full ownership of all schedules and notes you create.'
                )
              }
            >
              Terms of Service
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'Security',
                  'Passwords are salted and hashed with scrypt on the server, and sessions use HTTP-only cookies.'
                )
              }
            >
              Security
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() =>
                openInfo(
                  'Contact Us',
                  'Have feedback, feature requests, or a question? Send a note directly to our backend.',
                  true
                )
              }
            >
              Contact Us
            </button>
          </div>
        </div>

        <div className="st-container st-footer-bottom">
          <p>© 2026 Study-Track. Full-stack study planner powered by Next.js API routes.</p>
          <div className="st-footer-bottom-links">
            <button type="button" className="footer-link-btn" onClick={handleResetDemo}>
              Reset Workspace Data
            </button>
            <span>•</span>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => openInfo('Privacy Policy', 'Your study data stays private and secure.')}
            >
              Privacy
            </button>
            <span>•</span>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => openInfo('Terms of Service', 'Standard student-friendly terms apply.')}
            >
              Terms
            </button>
          </div>
        </div>
      </footer>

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
                  placeholder="tina@university.edu"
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

      {/* INFO / CONTACT MODAL */}
      {infoModal.open && (
        <div className="st-modal-backdrop" onClick={() => setInfoModal({ ...infoModal, open: false })}>
          <div className="st-modal-card" onClick={e => e.stopPropagation()}>
            <div className="st-modal-head">
              <h3>{infoModal.title}</h3>
              <button
                type="button"
                className="st-modal-close"
                onClick={() => setInfoModal({ ...infoModal, open: false })}
              >
                <X size={18} />
              </button>
            </div>
            <p className="st-modal-body-text">{infoModal.body}</p>

            {infoModal.showContact && (
              <form className="st-modal-form" onSubmit={handleContactSubmit}>
                <label>
                  Your Name
                  <input
                    type="text"
                    required
                    placeholder="Tina Sharma"
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    required
                    placeholder="tina@university.edu"
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                  />
                </label>
                <label>
                  Message
                  <textarea
                    rows={3}
                    required
                    placeholder="How can we help?"
                    value={contactMessage}
                    onChange={e => setContactMessage(e.target.value)}
                  />
                </label>
                <button type="submit" className="st-btn-primary full-width" disabled={contactBusy}>
                  {contactBusy ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* GOOGLE CALENDAR SYNC MODAL */}
      {googleModalOpen && (
        <div className="st-modal-backdrop" onClick={() => setGoogleModalOpen(false)}>
          <div className="st-modal-card" onClick={e => e.stopPropagation()}>
            <div className="st-modal-head">
              <h3>Google Calendar Sync</h3>
              <button
                type="button"
                className="st-modal-close"
                onClick={() => setGoogleModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <p className="st-modal-body-text">
              Import events from your Google Calendar into Study-Track or download your weekly
              timetable as an <code>.ics</code> file to import directly into Google Calendar.
            </p>
            <form className="st-modal-form" onSubmit={handleGoogleSync}>
              <label>
                Google Account Email
                <input
                  type="email"
                  required
                  value={googleEmail}
                  onChange={e => setGoogleEmail(e.target.value)}
                  placeholder="student@gmail.com"
                />
              </label>
              <button type="submit" className="st-btn-primary full-width" disabled={googleBusy}>
                {googleBusy ? 'Syncing...' : 'Sync Events from Google Calendar'}
              </button>
              <a
                href="/api/timetable/export-ics"
                download="study-track-timetable.ics"
                className="st-btn-outline full-width"
                style={{ justifyContent: 'center' }}
              >
                <Download size={15} /> Download .ICS for Google Calendar
              </a>
            </form>
          </div>
        </div>
      )}

      {/* DISTRACTION-FREE FOCUS MODE OVERLAY */}
      {focusMode && (
        <div className="st-focus-overlay">
          <div className="st-focus-card">
            <div className="st-focus-top">
              <span className="ws-pill">DISTRACTION-FREE FOCUS MODE</span>
              <button
                type="button"
                className="st-icon-pill-btn"
                onClick={() => setFocusMode(false)}
              >
                <Minimize2 size={14} /> Exit Focus Mode
              </button>
            </div>

            <div className="st-focus-task-picker">
              <label>Current Task:</label>
              <select
                value={focusTaskId || tasks.find(t => t.status !== 'done')?.id || ''}
                onChange={e => setFocusTaskId(e.target.value)}
              >
                {tasks.filter(t => t.status !== 'done').map(t => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.subject} · Due {t.deadline})
                  </option>
                ))}
                {tasks.filter(t => t.status !== 'done').length === 0 && (
                  <option value="">Deep Focus Study Block</option>
                )}
              </select>
            </div>

            <div className="st-focus-clock">{formatClock(timerSeconds)}</div>

            <div className="st-focus-actions">
              <button
                type="button"
                className="st-btn-primary st-btn-lg"
                onClick={() => setTimerRunning(r => !r)}
              >
                {timerRunning ? (
                  <>
                    <Pause size={18} /> Pause Timer
                  </>
                ) : (
                  <>
                    <Play size={18} fill="currentColor" /> Start Focus
                  </>
                )}
              </button>
              <button
                type="button"
                className="st-btn-outline st-btn-lg"
                onClick={handleCompleteFocusTask}
              >
                <Check size={18} /> Complete Task & Log
              </button>
            </div>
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
