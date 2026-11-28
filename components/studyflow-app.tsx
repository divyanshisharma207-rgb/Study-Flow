'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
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
  Edit2,
  Check,
  X,
  Layers,
  TrendingUp,
  Target,
  Menu,
  ChevronRight,
  ChevronLeft,
  Calendar,
  AlertCircle,
  Filter,
  Sliders,
  CheckSquare,
  Square,
  BookOpen,
  HelpCircle,
  Zap,
} from 'lucide-react'

// =====================================================================
// DATA MODELS & TYPES
// =====================================================================
export type Subject = {
  id: string
  name: string
  color: string
  targetHours: number
  progressHours: number
}

export type TaskType = 'Assignment' | 'Exam' | 'Reading' | 'Project'
export type Priority = 'High' | 'Medium' | 'Low'
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

export type Task = {
  id: string
  title: string
  subjectId: string
  type: TaskType
  deadline: string // YYYY-MM-DD
  priority: Priority
  estimatedHours: number
  status: TaskStatus
}

export type StudySession = {
  id: string
  title: string
  subjectId: string
  taskId?: string
  dayIndex: number // 0 = Mon, ..., 6 = Sun
  timeSlot: string // "09:00", "11:30", "14:00", "17:00", "19:00"
  durationMinutes: number
  completed: boolean
}

export type DailyAvailability = {
  [dayIndex: number]: number // hours available per day (0..6)
}

// Default Initial Sample Data
const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'sub-1', name: 'Algorithms (CS 301)', color: '#4f46e5', targetHours: 8, progressHours: 5.5 },
  { id: 'sub-2', name: 'Database Systems', color: '#10b981', targetHours: 6, progressHours: 4.0 },
  { id: 'sub-3', name: 'Operating Systems', color: '#f59e0b', targetHours: 7, progressHours: 3.5 },
  { id: 'sub-4', name: 'Web Engineering', color: '#f43f5e', targetHours: 5, progressHours: 4.5 },
  { id: 'sub-5', name: 'Calculus III & Stats', color: '#0284c7', targetHours: 6, progressHours: 2.0 },
]

const DEFAULT_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Assignment 2: Normalization & BCNF',
    subjectId: 'sub-2',
    type: 'Assignment',
    deadline: '2026-12-02',
    priority: 'High',
    estimatedHours: 3,
    status: 'In Progress',
  },
  {
    id: 'task-2',
    title: 'Operating Systems Midterm Exam',
    subjectId: 'sub-3',
    type: 'Exam',
    deadline: '2026-12-05',
    priority: 'High',
    estimatedHours: 6,
    status: 'Pending',
  },
  {
    id: 'task-3',
    title: 'LeetCode Graph Algorithms Problem Set',
    subjectId: 'sub-1',
    type: 'Assignment',
    deadline: '2026-12-04',
    priority: 'Medium',
    estimatedHours: 2.5,
    status: 'Pending',
  },
  {
    id: 'task-4',
    title: 'Web Dev: Authentication & Next.js Project',
    subjectId: 'sub-4',
    type: 'Project',
    deadline: '2026-12-08',
    priority: 'Medium',
    estimatedHours: 4,
    status: 'In Progress',
  },
  {
    id: 'task-5',
    title: 'Calculus Chapter 7 Vector Integration',
    subjectId: 'sub-5',
    type: 'Reading',
    deadline: '2026-12-10',
    priority: 'Low',
    estimatedHours: 2,
    status: 'Completed',
  },
]

const DEFAULT_SESSIONS: StudySession[] = [
  { id: 'ses-1', title: 'CS 301 · Algorithms Lecture', subjectId: 'sub-1', dayIndex: 0, timeSlot: '09:00', durationMinutes: 90, completed: true },
  { id: 'ses-2', title: 'Database Systems Lab', subjectId: 'sub-2', dayIndex: 0, timeSlot: '11:30', durationMinutes: 90, completed: true },
  { id: 'ses-3', title: 'OS · Virtual Memory Study', subjectId: 'sub-3', dayIndex: 1, timeSlot: '14:00', durationMinutes: 90, completed: true },
  { id: 'ses-4', title: 'Web Project Sprint', subjectId: 'sub-4', dayIndex: 2, timeSlot: '14:00', durationMinutes: 120, completed: false },
  { id: 'ses-5', title: 'Normalization Problem Set', subjectId: 'sub-2', dayIndex: 3, timeSlot: '09:00', durationMinutes: 90, completed: false },
  { id: 'ses-6', title: 'OS Midterm Revision Session', subjectId: 'sub-3', dayIndex: 4, timeSlot: '11:30', durationMinutes: 120, completed: false },
  { id: 'ses-7', title: 'Algorithms Graph Practice', subjectId: 'sub-1', dayIndex: 4, timeSlot: '14:00', durationMinutes: 90, completed: false },
  { id: 'ses-8', title: 'Weekend Calculus Problem Set', subjectId: 'sub-5', dayIndex: 5, timeSlot: '10:00', durationMinutes: 120, completed: false },
]

const DEFAULT_AVAILABILITY: DailyAvailability = {
  0: 4, // Mon: 4h
  1: 4, // Tue: 4h
  2: 5, // Wed: 5h
  3: 4, // Thu: 4h
  4: 5, // Fri: 5h
  5: 6, // Sat: 6h
  6: 3, // Sun: 3h
}

const STORAGE_KEY = 'studytrack-prototype-data-v1'
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const TIME_SLOTS = ['09:00', '11:30', '14:00', '17:00', '19:00']

export default function StudyTrackPrototype() {
  // App views: 'landing' (landing page view) or interactive app tabs
  const [activeTab, setActiveTab] = useState<'calendar' | 'tasks' | 'timer' | 'progress' | 'settings'>('calendar')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  // State with Local Storage persistence
  const [subjects, setSubjects] = useState<Subject[]>(DEFAULT_SUBJECTS)
  const [tasks, setTasks] = useState<Task[]>(DEFAULT_TASKS)
  const [sessions, setSessions] = useState<StudySession[]>(DEFAULT_SESSIONS)
  const [availability, setAvailability] = useState<DailyAvailability>(DEFAULT_AVAILABILITY)

  // Focus Timer state
  const [timerSubjectId, setTimerSubjectId] = useState<string>(DEFAULT_SUBJECTS[0]?.id || '')
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60)
  const [timerDurationInitial, setTimerDurationInitial] = useState<number>(25 * 60)
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false)
  const [timerMode, setTimerMode] = useState<'pomo' | 'short' | 'long' | 'custom'>('pomo')

  // Modals & form state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null)
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false)

  // Form Fields for Task
  const [taskFormTitle, setTaskFormTitle] = useState('')
  const [taskFormSubjectId, setTaskFormSubjectId] = useState('')
  const [taskFormType, setTaskFormType] = useState<TaskType>('Assignment')
  const [taskFormDeadline, setTaskFormDeadline] = useState('2026-12-05')
  const [taskFormPriority, setTaskFormPriority] = useState<Priority>('High')
  const [taskFormHours, setTaskFormHours] = useState(2)

  // Form Fields for Subject
  const [subFormName, setSubFormName] = useState('')
  const [subFormColor, setSubFormColor] = useState('#4f46e5')
  const [subFormHours, setSubFormHours] = useState(6)

  // Form Fields for Session
  const [sesFormTitle, setSesFormTitle] = useState('')
  const [sesFormSubjectId, setSesFormSubjectId] = useState('')
  const [sesFormDay, setSesFormDay] = useState(0)
  const [sesFormTime, setSesFormTime] = useState('09:00')
  const [sesFormDuration, setSesFormDuration] = useState(90)

  // Filter states
  const [taskFilterStatus, setTaskFilterStatus] = useState<string>('All')
  const [taskFilterSubject, setTaskFilterSubject] = useState<string>('All')
  const [taskFilterPriority, setTaskFilterPriority] = useState<string>('All')
  const [calendarViewMode, setCalendarViewMode] = useState<'all' | 'pending' | 'completed'>('all')

  // Load from local storage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const data = JSON.parse(saved)
        if (data.subjects) setSubjects(data.subjects)
        if (data.tasks) setTasks(data.tasks)
        if (data.sessions) setSessions(data.sessions)
        if (data.availability) setAvailability(data.availability)
        if (data.subjects?.[0]?.id) setTimerSubjectId(data.subjects[0].id)
      }
    } catch {
      // Ignore parse errors and retain defaults
    }
  }, [])

  // Save to local storage on changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          subjects,
          tasks,
          sessions,
          availability,
        })
      )
    } catch {
      // Storage unavailable or disabled
    }
  }, [subjects, tasks, sessions, availability])

  // Timer Tick Effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isTimerRunning && timerSecondsLeft > 0) {
      interval = setInterval(() => {
        setTimerSecondsLeft(prev => prev - 1)
      }, 1000)
    } else if (isTimerRunning && timerSecondsLeft === 0) {
      setIsTimerRunning(false)
      // Log progress to the subject
      const minutesLogged = Math.round(timerDurationInitial / 60)
      const hoursLogged = Number((minutesLogged / 60).toFixed(1))
      addProgressToSubject(timerSubjectId, hoursLogged)
      showToast(`🎉 Focus session complete! ${minutesLogged} mins logged to subject.`)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isTimerRunning, timerSecondsLeft, timerDurationInitial, timerSubjectId])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => setToastMessage(''), 3500)
  }

  // Helper to add progress to subject
  const addProgressToSubject = (subjectId: string, hours: number) => {
    setSubjects(prev =>
      prev.map(s => (s.id === subjectId ? { ...s, progressHours: Number((s.progressHours + hours).toFixed(1)) } : s))
    )
  }

  // Timer Controls
  const handleStartTimer = () => setIsTimerRunning(true)
  const handlePauseTimer = () => setIsTimerRunning(false)
  const handleResetTimer = () => {
    setIsTimerRunning(false)
    setTimerSecondsLeft(timerDurationInitial)
  }

  const setTimerPreset = (mode: 'pomo' | 'short' | 'long' | 'custom', minutes: number) => {
    setIsTimerRunning(false)
    setTimerMode(mode)
    const secs = minutes * 60
    setTimerDurationInitial(secs)
    setTimerSecondsLeft(secs)
  }

  // Complete a Study Session
  const toggleSessionComplete = (id: string) => {
    setSessions(prev =>
      prev.map(ses => {
        if (ses.id === id) {
          const newStatus = !ses.completed
          // adjust subject progress
          const delta = (ses.durationMinutes / 60) * (newStatus ? 1 : -1)
          addProgressToSubject(ses.subjectId, Number(delta.toFixed(1)))
          return { ...ses, completed: newStatus }
        }
        return ses
      })
    )
    showToast('Study session status updated!')
  }

  // Delete a Study Session
  const deleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    showToast('Session removed from timetable')
  }

  // Delete a Task
  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
    showToast('Task removed successfully')
  }

  // Toggle Task Completion
  const toggleTaskStatus = (id: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === id) {
          const nextStatus: TaskStatus = t.status === 'Completed' ? 'Pending' : 'Completed'
          return { ...t, status: nextStatus }
        }
        return t
      })
    )
    showToast('Task status updated!')
  }

  // Delete Subject
  const deleteSubject = (id: string) => {
    if (subjects.length <= 1) {
      showToast('You must keep at least one subject.')
      return
    }
    setSubjects(prev => prev.filter(s => s.id !== id))
    setTasks(prev => prev.filter(t => t.subjectId !== id))
    setSessions(prev => prev.filter(s => s.subjectId !== id))
    showToast('Subject and associated tasks removed')
  }

  // Smart Schedule Generator
  const generateSmartSchedule = () => {
    // 1. Filter out completed tasks
    const activeTasks = tasks.filter(t => t.status !== 'Completed')
    if (activeTasks.length === 0) {
      showToast('No pending tasks to schedule. Add some assignments or exams first!')
      return
    }

    // 2. Sort by Priority (High > Med > Low) and then by Deadline (closest first)
    const priorityWeight = { High: 3, Medium: 2, Low: 1 }
    const sortedTasks = [...activeTasks].sort((a, b) => {
      const pDiff = priorityWeight[b.priority] - priorityWeight[a.priority]
      if (pDiff !== 0) return pDiff
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    })

    // 3. Allocate study blocks based on daily availability hours
    const newGeneratedSessions: StudySession[] = []
    let taskIdx = 0

    // Schedule across days (Mon to Sun)
    for (let day = 0; day < 7; day++) {
      const hoursAvailable = availability[day] || 3
      // Max slots per day based on available hours (each slot ~90m = 1.5h)
      const maxSlots = Math.min(Math.floor(hoursAvailable / 1.5), TIME_SLOTS.length)

      for (let slot = 0; slot < maxSlots; slot++) {
        const currentTask = sortedTasks[taskIdx % sortedTasks.length]
        const subject = subjects.find(s => s.id === currentTask.subjectId) || subjects[0]

        newGeneratedSessions.push({
          id: `gen-${day}-${slot}-${Date.now()}`,
          title: `${currentTask.type === 'Exam' ? 'Exam Prep: ' : 'Focus: '}${currentTask.title}`,
          subjectId: subject.id,
          taskId: currentTask.id,
          dayIndex: day,
          timeSlot: TIME_SLOTS[slot],
          durationMinutes: 90,
          completed: false,
        })

        taskIdx++
      }
    }

    setSessions(newGeneratedSessions)
    showToast(`✨ Smart Schedule generated! ${newGeneratedSessions.length} study sessions prioritized.`)
    setActiveTab('calendar')
  }

  // Restore Default Sample Data
  const restoreSampleData = () => {
    setSubjects(DEFAULT_SUBJECTS)
    setTasks(DEFAULT_TASKS)
    setSessions(DEFAULT_SESSIONS)
    setAvailability(DEFAULT_AVAILABILITY)
    showToast('Demo data restored successfully!')
  }

  // Open Task Modal
  const openCreateTaskModal = () => {
    setEditingTask(null)
    setTaskFormTitle('')
    setTaskFormSubjectId(subjects[0]?.id || '')
    setTaskFormType('Assignment')
    setTaskFormDeadline('2026-12-05')
    setTaskFormPriority('High')
    setTaskFormHours(2)
    setIsTaskModalOpen(true)
  }

  const openEditTaskModal = (task: Task) => {
    setEditingTask(task)
    setTaskFormTitle(task.title)
    setTaskFormSubjectId(task.subjectId)
    setTaskFormType(task.type)
    setTaskFormDeadline(task.deadline)
    setTaskFormPriority(task.priority)
    setTaskFormHours(task.estimatedHours)
    setIsTaskModalOpen(true)
  }

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskFormTitle.trim()) {
      showToast('Please enter a task title.')
      return
    }

    if (editingTask) {
      setTasks(prev =>
        prev.map(t =>
          t.id === editingTask.id
            ? {
                ...t,
                title: taskFormTitle.trim(),
                subjectId: taskFormSubjectId,
                type: taskFormType,
                deadline: taskFormDeadline,
                priority: taskFormPriority,
                estimatedHours: Number(taskFormHours),
              }
            : t
        )
      )
      showToast('Task updated successfully!')
    } else {
      const newTask: Task = {
        id: `task-${Date.now()}`,
        title: taskFormTitle.trim(),
        subjectId: taskFormSubjectId,
        type: taskFormType,
        deadline: taskFormDeadline,
        priority: taskFormPriority,
        estimatedHours: Number(taskFormHours),
        status: 'Pending',
      }
      setTasks(prev => [newTask, ...prev])
      showToast('New task added!')
    }
    setIsTaskModalOpen(false)
  }

  // Open Subject Modal
  const openCreateSubjectModal = () => {
    setEditingSubject(null)
    setSubFormName('')
    setSubFormColor('#4f46e5')
    setSubFormHours(6)
    setIsSubjectModalOpen(true)
  }

  const openEditSubjectModal = (sub: Subject) => {
    setEditingSubject(sub)
    setSubFormName(sub.name)
    setSubFormColor(sub.color)
    setSubFormHours(sub.targetHours)
    setIsSubjectModalOpen(true)
  }

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subFormName.trim()) {
      showToast('Please enter a subject name.')
      return
    }

    if (editingSubject) {
      setSubjects(prev =>
        prev.map(s =>
          s.id === editingSubject.id
            ? { ...s, name: subFormName.trim(), color: subFormColor, targetHours: Number(subFormHours) }
            : s
        )
      )
      showToast('Subject updated!')
    } else {
      const newSub: Subject = {
        id: `sub-${Date.now()}`,
        name: subFormName.trim(),
        color: subFormColor,
        targetHours: Number(subFormHours),
        progressHours: 0,
      }
      setSubjects(prev => [...prev, newSub])
      showToast('New subject added!')
    }
    setIsSubjectModalOpen(false)
  }

  // Open Session Modal
  const openCreateSessionModal = () => {
    setSesFormTitle('')
    setSesFormSubjectId(subjects[0]?.id || '')
    setSesFormDay(0)
    setSesFormTime('09:00')
    setSesFormDuration(90)
    setIsSessionModalOpen(true)
  }

  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault()
    if (!sesFormTitle.trim()) {
      showToast('Please enter a session title.')
      return
    }

    const newSes: StudySession = {
      id: `ses-${Date.now()}`,
      title: sesFormTitle.trim(),
      subjectId: sesFormSubjectId,
      dayIndex: Number(sesFormDay),
      timeSlot: sesFormTime,
      durationMinutes: Number(sesFormDuration),
      completed: false,
    }
    setSessions(prev => [...prev, newSes])
    setIsSessionModalOpen(false)
    showToast('Study session scheduled!')
  }

  // Filtered Tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchStatus = taskFilterStatus === 'All' || t.status === taskFilterStatus
      const matchSubject = taskFilterSubject === 'All' || t.subjectId === taskFilterSubject
      const matchPriority = taskFilterPriority === 'All' || t.priority === taskFilterPriority
      return matchStatus && matchSubject && matchPriority
    })
  }, [tasks, taskFilterStatus, taskFilterSubject, taskFilterPriority])

  // Overall Statistics
  const totalTargetHours = subjects.reduce((sum, s) => sum + s.targetHours, 0)
  const totalCompletedHours = subjects.reduce((sum, s) => sum + s.progressHours, 0)
  const weeklyCompletionRate = Math.round((totalCompletedHours / Math.max(totalTargetHours, 1)) * 100)
  const completedTasksCount = tasks.filter(t => t.status === 'Completed').length
  const pendingTasksCount = tasks.filter(t => t.status !== 'Completed').length
  const totalAvailableWeeklyHours = Object.values(availability).reduce((sum, h) => sum + h, 0)

  // Format Timer Display
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60)
    const remainSecs = secs % 60
    return `${String(mins).padStart(2, '0')}:${String(remainSecs).padStart(2, '0')}`
  }

  return (
    <div className="studytrack-site">
      {/* 1. TOP NAVIGATION BAR */}
      <header className="st-navbar">
        <div className="st-nav-container">
          <div className="st-brand">
            <span className="st-brand-logo">
              <CalendarDays size={20} strokeWidth={2.4} />
            </span>
            <span className="st-brand-name">
              Study<span className="st-brand-accent">-Track</span>
            </span>
            <span className="prototype-pill">Functional Prototype</span>
          </div>

          {/* Prototype View Tabs in Navbar */}
          <nav className="st-nav-links app-mode-nav">
            <button
              className={`nav-tab-link ${activeTab === 'calendar' ? 'active' : ''}`}
              onClick={() => setActiveTab('calendar')}
            >
              <Calendar size={15} />
              <span>Calendar</span>
            </button>
            <button
              className={`nav-tab-link ${activeTab === 'tasks' ? 'active' : ''}`}
              onClick={() => setActiveTab('tasks')}
            >
              <CheckSquare size={15} />
              <span>Tasks & Exams</span>
              {pendingTasksCount > 0 && <span className="tab-badge">{pendingTasksCount}</span>}
            </button>
            <button
              className={`nav-tab-link ${activeTab === 'timer' ? 'active' : ''}`}
              onClick={() => setActiveTab('timer')}
            >
              <Clock3 size={15} />
              <span>Focus Timer</span>
              {isTimerRunning && <span className="active-dot" />}
            </button>
            <button
              className={`nav-tab-link ${activeTab === 'progress' ? 'active' : ''}`}
              onClick={() => setActiveTab('progress')}
            >
              <TrendingUp size={15} />
              <span>Progress</span>
            </button>
            <button
              className={`nav-tab-link ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <Sliders size={15} />
              <span>Subjects & Hours</span>
            </button>
          </nav>

          <div className="st-nav-actions">
            <button className="st-btn-ghost-sm" onClick={restoreSampleData} title="Reset to sample demo data">
              Reset Demo
            </button>
            <button className="st-btn-primary" onClick={generateSmartSchedule}>
              <Sparkles size={15} />
              <span>Smart Schedule</span>
            </button>
            <button
              className="st-mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="st-mobile-menu">
            <button
              className={`mobile-nav-btn ${activeTab === 'calendar' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('calendar')
                setMobileMenuOpen(false)
              }}
            >
              📅 Weekly Calendar & Schedule
            </button>
            <button
              className={`mobile-nav-btn ${activeTab === 'tasks' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('tasks')
                setMobileMenuOpen(false)
              }}
            >
              📝 Tasks, Deadlines & Exams ({pendingTasksCount} pending)
            </button>
            <button
              className={`mobile-nav-btn ${activeTab === 'timer' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('timer')
                setMobileMenuOpen(false)
              }}
            >
              ⏱️ Study Focus Timer
            </button>
            <button
              className={`mobile-nav-btn ${activeTab === 'progress' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('progress')
                setMobileMenuOpen(false)
              }}
            >
              📊 Progress & Subject Analytics
            </button>
            <button
              className={`mobile-nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('settings')
                setMobileMenuOpen(false)
              }}
            >
              ⚙️ Subjects & Daily Availability
            </button>
            <div className="st-mobile-cta">
              <button
                className="st-btn-primary full-width"
                onClick={() => {
                  generateSmartSchedule()
                  setMobileMenuOpen(false)
                }}
              >
                ✨ Generate Smart Schedule
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. SUB-HERO BANNER WITH SUMMARY METRICS */}
      <section className="proto-summary-banner">
        <div className="st-container proto-summary-inner">
          <div className="proto-title-area">
            <h1>
              Stop guessing. <span className="st-gradient-text">Start tracking.</span>
            </h1>
            <p>
              Your interactive student planner prototype. Add assignments, set daily study availability, and let
              intelligent priority scheduling organize your semester.
            </p>
          </div>

          <div className="proto-quick-stats">
            <div className="quick-stat-box">
              <span className="stat-label">Weekly Progress</span>
              <strong>
                {totalCompletedHours} <small>/ {totalTargetHours}h</small>
              </strong>
              <div className="mini-progress-bar">
                <div className="fill" style={{ width: `${Math.min(weeklyCompletionRate, 100)}%` }} />
              </div>
            </div>

            <div className="quick-stat-box">
              <span className="stat-label">Study Streak</span>
              <strong>14 Days 🔥</strong>
              <small className="text-emerald">Active today</small>
            </div>

            <div className="quick-stat-box">
              <span className="stat-label">Pending Deadlines</span>
              <strong>{pendingTasksCount} Tasks</strong>
              <small className="text-amber">
                {tasks.filter(t => t.priority === 'High' && t.status !== 'Completed').length} urgent
              </small>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MAIN WORKSPACE / VIEWS CONTAINER */}
      <main className="st-container proto-workspace">
        {/* VIEW 1: CALENDAR & TIMETABLE */}
        {activeTab === 'calendar' && (
          <div className="workspace-card">
            {/* Toolbar */}
            <div className="workspace-card-toolbar">
              <div className="toolbar-left">
                <h2>Weekly Schedule</h2>
                <span className="toolbar-sub">
                  Prioritized by deadlines & study availability ({totalAvailableWeeklyHours}h planned weekly)
                </span>
              </div>

              <div className="toolbar-actions">
                <div className="view-filter-pills">
                  <button
                    className={`pill-btn ${calendarViewMode === 'all' ? 'active' : ''}`}
                    onClick={() => setCalendarViewMode('all')}
                  >
                    All Sessions ({sessions.length})
                  </button>
                  <button
                    className={`pill-btn ${calendarViewMode === 'pending' ? 'active' : ''}`}
                    onClick={() => setCalendarViewMode('pending')}
                  >
                    Pending ({sessions.filter(s => !s.completed).length})
                  </button>
                  <button
                    className={`pill-btn ${calendarViewMode === 'completed' ? 'active' : ''}`}
                    onClick={() => setCalendarViewMode('completed')}
                  >
                    Completed ({sessions.filter(s => s.completed).length})
                  </button>
                </div>

                <button className="st-btn-outline" onClick={openCreateSessionModal}>
                  <Plus size={15} /> Add Session
                </button>
                <button className="st-btn-primary" onClick={generateSmartSchedule}>
                  <Sparkles size={15} /> Re-Generate Schedule
                </button>
              </div>
            </div>

            {/* Weekly Calendar Table */}
            <div className="calendar-table-wrap">
              <div className="calendar-week-grid">
                {/* Header row */}
                <div className="cal-header-slot">Time</div>
                {DAY_NAMES.map((day, idx) => (
                  <div key={day} className={`cal-header-day ${idx === 4 ? 'is-today' : ''}`}>
                    <span>{day}</span>
                    <small>({availability[idx]}h avail)</small>
                    {idx === 4 && <span className="today-badge">TODAY</span>}
                  </div>
                ))}

                {/* Rows for Time Slots */}
                {TIME_SLOTS.map(slot => (
                  <React.Fragment key={slot}>
                    <div className="cal-time-cell">{slot}</div>
                    {DAY_NAMES.map((_, dayIdx) => {
                      const daySessions = sessions.filter(
                        s =>
                          s.dayIndex === dayIdx &&
                          s.timeSlot === slot &&
                          (calendarViewMode === 'all' ||
                            (calendarViewMode === 'pending' && !s.completed) ||
                            (calendarViewMode === 'completed' && s.completed))
                      )

                      return (
                        <div key={`${slot}-${dayIdx}`} className="cal-day-cell">
                          {daySessions.map(ses => {
                            const subject = subjects.find(s => s.id === ses.subjectId)
                            const color = subject?.color || '#4f46e5'

                            return (
                              <div
                                key={ses.id}
                                className={`cal-session-block ${ses.completed ? 'is-completed' : ''}`}
                                style={{ borderLeftColor: color }}
                              >
                                <div className="session-block-top">
                                  <button
                                    className={`session-check-btn ${ses.completed ? 'checked' : ''}`}
                                    onClick={() => toggleSessionComplete(ses.id)}
                                    title={ses.completed ? 'Mark incomplete' : 'Mark complete'}
                                  >
                                    {ses.completed ? <Check size={12} /> : null}
                                  </button>
                                  <strong>{ses.title}</strong>
                                  <button
                                    className="session-delete-btn"
                                    onClick={() => deleteSession(ses.id)}
                                    title="Delete session"
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                                <div className="session-block-meta">
                                  <span className="subject-chip" style={{ color: color }}>
                                    ● {subject?.name || 'Study'}
                                  </span>
                                  <span>{ses.durationMinutes}m</span>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {sessions.length === 0 && (
              <div className="empty-state-box">
                <Calendar size={36} className="text-subtle" />
                <h3>No study sessions scheduled</h3>
                <p>Click "Re-Generate Schedule" to auto-build sessions based on your tasks, or add one manually.</p>
                <button className="st-btn-primary" onClick={generateSmartSchedule}>
                  <Sparkles size={15} /> Auto-Generate Schedule
                </button>
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: TASKS, ASSIGNMENTS & EXAMS */}
        {activeTab === 'tasks' && (
          <div className="workspace-card">
            {/* Toolbar */}
            <div className="workspace-card-toolbar">
              <div className="toolbar-left">
                <h2>Assignments, Exams & Deadlines</h2>
                <span className="toolbar-sub">Prioritize your workload and track completion progress</span>
              </div>

              <button className="st-btn-primary" onClick={openCreateTaskModal}>
                <Plus size={15} /> Add Assignment / Exam
              </button>
            </div>

            {/* Filter Bar */}
            <div className="tasks-filter-bar">
              <div className="filter-group">
                <label>Status:</label>
                <select value={taskFilterStatus} onChange={e => setTaskFilterStatus(e.target.value)}>
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Subject:</label>
                <select value={taskFilterSubject} onChange={e => setTaskFilterSubject(e.target.value)}>
                  <option value="All">All Subjects</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Priority:</label>
                <select value={taskFilterPriority} onChange={e => setTaskFilterPriority(e.target.value)}>
                  <option value="All">All Priorities</option>
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
              </div>

              <div className="filter-count">
                Showing <strong>{filteredTasks.length}</strong> of {tasks.length} tasks
              </div>
            </div>

            {/* Task Table */}
            <div className="tasks-table-wrap">
              <table className="tasks-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }} />
                    <th>Task & Title</th>
                    <th>Subject</th>
                    <th>Type</th>
                    <th>Deadline</th>
                    <th>Priority</th>
                    <th>Est. Hours</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map(t => {
                    const subject = subjects.find(s => s.id === t.subjectId)
                    const isDone = t.status === 'Completed'

                    return (
                      <tr key={t.id} className={isDone ? 'row-done' : ''}>
                        <td>
                          <button
                            className={`task-row-checkbox ${isDone ? 'checked' : ''}`}
                            onClick={() => toggleTaskStatus(t.id)}
                            title={isDone ? 'Mark as pending' : 'Mark as complete'}
                          >
                            {isDone ? <Check size={13} /> : null}
                          </button>
                        </td>
                        <td>
                          <strong className="task-row-title">{t.title}</strong>
                        </td>
                        <td>
                          <span className="task-subject-tag" style={{ color: subject?.color || '#4f46e5' }}>
                            <span className="dot" style={{ backgroundColor: subject?.color || '#4f46e5' }} />
                            {subject?.name || 'Unassigned'}
                          </span>
                        </td>
                        <td>
                          <span className="task-type-badge">{t.type}</span>
                        </td>
                        <td>
                          <span className="task-deadline-text">{t.deadline}</span>
                        </td>
                        <td>
                          <span className={`priority-tag ${t.priority.toLowerCase()}`}>{t.priority}</span>
                        </td>
                        <td>{t.estimatedHours}h</td>
                        <td>
                          <span className={`status-pill ${t.status.toLowerCase().replace(' ', '-')}`}>
                            {t.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            className="icon-action-btn"
                            onClick={() => openEditTaskModal(t)}
                            title="Edit task"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            className="icon-action-btn delete"
                            onClick={() => deleteTask(t.id)}
                            title="Delete task"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              {filteredTasks.length === 0 && (
                <div className="empty-state-box">
                  <CheckSquare size={36} className="text-subtle" />
                  <h3>No tasks match your filters</h3>
                  <p>Try clearing filters or add a new assignment or exam.</p>
                  <button className="st-btn-outline" onClick={() => {
                    setTaskFilterStatus('All')
                    setTaskFilterSubject('All')
                    setTaskFilterPriority('All')
                  }}>
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 3: FOCUS TIMER */}
        {activeTab === 'timer' && (
          <div className="workspace-card timer-workspace-layout">
            <div className="timer-main-card">
              <div className="timer-header">
                <h2>Study Focus Timer</h2>
                <p>Select a subject and build focused momentum. Time automatically logs to subject progress.</p>
              </div>

              {/* Subject Selector for Timer */}
              <div className="timer-subject-select">
                <label>Currently Tracking For:</label>
                <select value={timerSubjectId} onChange={e => setTimerSubjectId(e.target.value)}>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.progressHours}h / {s.targetHours}h done)
                    </option>
                  ))}
                </select>
              </div>

              {/* Presets */}
              <div className="timer-preset-pills">
                <button
                  className={`preset-btn ${timerMode === 'pomo' ? 'active' : ''}`}
                  onClick={() => setTimerPreset('pomo', 25)}
                >
                  Pomodoro (25m)
                </button>
                <button
                  className={`preset-btn ${timerMode === 'short' ? 'active' : ''}`}
                  onClick={() => setTimerPreset('short', 5)}
                >
                  Short Break (5m)
                </button>
                <button
                  className={`preset-btn ${timerMode === 'long' ? 'active' : ''}`}
                  onClick={() => setTimerPreset('long', 15)}
                >
                  Long Break (15m)
                </button>
                <button
                  className={`preset-btn ${timerMode === 'custom' ? 'active' : ''}`}
                  onClick={() => setTimerPreset('custom', 50)}
                >
                  Deep Block (50m)
                </button>
              </div>

              {/* Timer Display Ring */}
              <div className="timer-display-circle">
                <div className="timer-circle-inner">
                  <span className="timer-clock-digits">{formatTime(timerSecondsLeft)}</span>
                  <span className="timer-target-subject">
                    {subjects.find(s => s.id === timerSubjectId)?.name || 'Study Session'}
                  </span>
                  <span className="timer-state-label">
                    {isTimerRunning ? '● Focusing Now' : timerSecondsLeft === 0 ? 'Session Complete!' : 'Ready'}
                  </span>
                </div>
              </div>

              {/* Timer Controls */}
              <div className="timer-controls-row">
                {!isTimerRunning ? (
                  <button className="st-btn-primary st-btn-lg" onClick={handleStartTimer}>
                    <Play size={18} fill="currentColor" /> Start Focus
                  </button>
                ) : (
                  <button className="st-btn-outline st-btn-lg" onClick={handlePauseTimer}>
                    <Pause size={18} /> Pause
                  </button>
                )}

                <button className="st-btn-ghost-sm" onClick={handleResetTimer}>
                  <RotateCcw size={16} /> Reset
                </button>
              </div>
            </div>

            {/* Sidebar with Subject Focus Summary */}
            <div className="timer-sidebar">
              <h3>Today's Study Progress</h3>
              <div className="subject-progress-stack">
                {subjects.map(s => {
                  const pct = Math.round((s.progressHours / Math.max(s.targetHours, 1)) * 100)
                  return (
                    <div key={s.id} className="sub-progress-row">
                      <div className="sub-row-head">
                        <span style={{ color: s.color, fontWeight: 700 }}>● {s.name}</span>
                        <span>
                          <strong>{s.progressHours}h</strong> / {s.targetHours}h ({pct}%)
                        </span>
                      </div>
                      <div className="progress-track-bar">
                        <div className="fill" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: s.color }} />
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="timer-tip-box">
                <Zap size={18} className="text-amber" />
                <div>
                  <strong>Pro Tip:</strong>
                  <p>Study in 25 or 50 minute blocks with 5 minute screen resets to maintain maximum retention.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 4: PROGRESS & ANALYTICS */}
        {activeTab === 'progress' && (
          <div className="workspace-card">
            <div className="workspace-card-toolbar">
              <div className="toolbar-left">
                <h2>Progress & Subject Analytics</h2>
                <span className="toolbar-sub">Review weekly targets, course balances, and deficit warnings</span>
              </div>
            </div>

            <div className="progress-overview-grid">
              {/* Card 1: Weekly Target Meter */}
              <div className="analytics-card">
                <span className="card-eyebrow">SEMESTER PACING</span>
                <h3>Weekly Target Hours</h3>
                <div className="meter-huge">
                  <strong>{totalCompletedHours}h</strong>
                  <small>/ {totalTargetHours}h Goal</small>
                </div>
                <div className="progress-track-bar large">
                  <div
                    className="fill"
                    style={{ width: `${Math.min(weeklyCompletionRate, 100)}%`, background: 'var(--st-primary-gradient)' }}
                  />
                </div>
                <span className="metric-foot">
                  {weeklyCompletionRate >= 80 ? (
                    <span className="text-emerald">✓ Excellent rhythm! On pace for semester targets.</span>
                  ) : (
                    <span className="text-amber">⚠️ Keep going: {totalTargetHours - totalCompletedHours}h remaining this week.</span>
                  )}
                </span>
              </div>

              {/* Card 2: Tasks Completion Ratio */}
              <div className="analytics-card">
                <span className="card-eyebrow">WORKLOAD COMPLETION</span>
                <h3>Assignments & Exams</h3>
                <div className="meter-huge">
                  <strong>{completedTasksCount}</strong>
                  <small>/ {tasks.length} Completed</small>
                </div>
                <div className="progress-track-bar large">
                  <div
                    className="fill"
                    style={{
                      width: `${Math.round((completedTasksCount / Math.max(tasks.length, 1)) * 100)}%`,
                      backgroundColor: '#10b981',
                    }}
                  />
                </div>
                <span className="metric-foot">
                  {pendingTasksCount} tasks currently pending across all subjects.
                </span>
              </div>

              {/* Card 3: Subject Breakdown Bars */}
              <div className="analytics-card full-width-card">
                <span className="card-eyebrow">SUBJECT TIME DISTRIBUTION</span>
                <h3>Hours Logged vs. Target per Subject</h3>
                <div className="subjects-analytics-list">
                  {subjects.map(s => {
                    const ratio = Math.round((s.progressHours / Math.max(s.targetHours, 1)) * 100)
                    const isDeficit = ratio < 50

                    return (
                      <div key={s.id} className="subject-metric-card">
                        <div className="sub-metric-header">
                          <strong style={{ color: s.color }}>● {s.name}</strong>
                          <span>
                            {s.progressHours}h logged (Target: {s.targetHours}h)
                          </span>
                        </div>
                        <div className="progress-track-bar">
                          <div className="fill" style={{ width: `${Math.min(ratio, 100)}%`, backgroundColor: s.color }} />
                        </div>
                        <div className="sub-metric-footer">
                          <span>{ratio}% of target met</span>
                          {isDeficit ? (
                            <span className="deficit-badge">Deficit alert: needs attention</span>
                          ) : (
                            <span className="on-track-badge">On track</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5: SUBJECTS & DAILY AVAILABILITY SETTINGS */}
        {activeTab === 'settings' && (
          <div className="workspace-card">
            <div className="workspace-card-toolbar">
              <div className="toolbar-left">
                <h2>Subjects & Study Availability</h2>
                <span className="toolbar-sub">Configure your courses, weekly goals, and daily hours for schedule generation</span>
              </div>

              <button className="st-btn-primary" onClick={openCreateSubjectModal}>
                <Plus size={15} /> Add New Subject
              </button>
            </div>

            <div className="settings-split-grid">
              {/* Left Column: Subjects Management */}
              <div className="settings-section">
                <h3>Your Active Subjects</h3>
                <div className="subjects-edit-list">
                  {subjects.map(s => (
                    <div key={s.id} className="subject-manage-card">
                      <div className="color-swatch" style={{ backgroundColor: s.color }} />
                      <div className="subject-manage-info">
                        <strong>{s.name}</strong>
                        <span>Weekly Target: {s.targetHours} hrs</span>
                      </div>
                      <div className="subject-manage-actions">
                        <button
                          className="icon-action-btn"
                          onClick={() => openEditSubjectModal(s)}
                          title="Edit subject"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          className="icon-action-btn delete"
                          onClick={() => deleteSubject(s.id)}
                          title="Delete subject"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Daily Availability Configuration */}
              <div className="settings-section">
                <h3>Daily Study Availability (Hours/Day)</h3>
                <p className="setting-hint">
                  The schedule generator uses these hours to fit your urgent assignments and exam preparation into realistic daily blocks.
                </p>

                <div className="availability-inputs-grid">
                  {DAY_NAMES.map((day, idx) => (
                    <div key={day} className="day-avail-box">
                      <label>{day}</label>
                      <div className="input-stepper">
                        <input
                          type="number"
                          min="0"
                          max="14"
                          step="0.5"
                          value={availability[idx] || 0}
                          onChange={e => {
                            const val = Number(e.target.value)
                            setAvailability(prev => ({ ...prev, [idx]: val }))
                          }}
                        />
                        <span>hrs</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="total-avail-summary">
                  <span>Total Weekly Available Study Time:</span>
                  <strong>{totalAvailableWeeklyHours} Hours</strong>
                </div>

                <button className="st-btn-primary full-width" onClick={generateSmartSchedule}>
                  <Sparkles size={16} /> Re-Calculate & Generate Timetable
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 4. MODALS FOR CRUD OPERATIONS */}

      {/* MODAL 1: ADD / EDIT TASK */}
      {isTaskModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsTaskModalOpen(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingTask ? 'Edit Task / Exam' : 'Add New Task or Exam'}</h3>
              <button className="modal-close" onClick={() => setIsTaskModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveTask} className="modal-form">
              <label>
                Title *
                <input
                  required
                  placeholder="e.g. Midterm Revision, Problem Set 3"
                  value={taskFormTitle}
                  onChange={e => setTaskFormTitle(e.target.value)}
                  autoFocus
                />
              </label>

              <div className="form-row-2">
                <label>
                  Subject *
                  <select value={taskFormSubjectId} onChange={e => setTaskFormSubjectId(e.target.value)}>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Type
                  <select value={taskFormType} onChange={e => setTaskFormType(e.target.value as TaskType)}>
                    <option value="Assignment">Assignment</option>
                    <option value="Exam">Exam</option>
                    <option value="Reading">Reading</option>
                    <option value="Project">Project</option>
                  </select>
                </label>
              </div>

              <div className="form-row-2">
                <label>
                  Deadline *
                  <input
                    type="date"
                    required
                    value={taskFormDeadline}
                    onChange={e => setTaskFormDeadline(e.target.value)}
                  />
                </label>

                <label>
                  Priority
                  <select value={taskFormPriority} onChange={e => setTaskFormPriority(e.target.value as Priority)}>
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>
                </label>
              </div>

              <label>
                Estimated Hours Needed
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  max="40"
                  value={taskFormHours}
                  onChange={e => setTaskFormHours(Number(e.target.value))}
                />
              </label>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setIsTaskModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD / EDIT SUBJECT */}
      {isSubjectModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsSubjectModalOpen(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingSubject ? 'Edit Subject' : 'Add New Subject'}</h3>
              <button className="modal-close" onClick={() => setIsSubjectModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveSubject} className="modal-form">
              <label>
                Subject Name *
                <input
                  required
                  placeholder="e.g. Artificial Intelligence, Macroeconomics"
                  value={subFormName}
                  onChange={e => setSubFormName(e.target.value)}
                  autoFocus
                />
              </label>

              <div className="form-row-2">
                <label>
                  Weekly Target (Hours)
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={subFormHours}
                    onChange={e => setSubFormHours(Number(e.target.value))}
                  />
                </label>

                <label>
                  Color Tag
                  <input
                    type="color"
                    value={subFormColor}
                    onChange={e => setSubFormColor(e.target.value)}
                    style={{ height: '42px', padding: '4px' }}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setIsSubjectModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingSubject ? 'Update Subject' : 'Add Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD SESSION */}
      {isSessionModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsSessionModalOpen(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Schedule Study Session</h3>
              <button className="modal-close" onClick={() => setIsSessionModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveSession} className="modal-form">
              <label>
                Session Title *
                <input
                  required
                  placeholder="e.g. Deep Work: Algorithm Sets"
                  value={sesFormTitle}
                  onChange={e => setSesFormTitle(e.target.value)}
                  autoFocus
                />
              </label>

              <label>
                Subject
                <select value={sesFormSubjectId} onChange={e => setSesFormSubjectId(e.target.value)}>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-row-2">
                <label>
                  Day
                  <select value={sesFormDay} onChange={e => setSesFormDay(Number(e.target.value))}>
                    {DAY_NAMES.map((d, i) => (
                      <option key={d} value={i}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Time Slot
                  <select value={sesFormTime} onChange={e => setSesFormTime(e.target.value)}>
                    {TIME_SLOTS.map(t => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label>
                Duration (Minutes)
                <input
                  type="number"
                  min="30"
                  max="240"
                  step="15"
                  value={sesFormDuration}
                  onChange={e => setSesFormDuration(Number(e.target.value))}
                />
              </label>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setIsSessionModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Schedule Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="showcase-toast">
          <Sparkles size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 6. FOOTER */}
      <footer className="st-footer">
        <div className="st-container st-footer-bottom">
          <p>© 2026 Study-Track. All data saved locally in your browser storage.</p>
          <div className="st-footer-bottom-links">
            <button className="text-link-btn" onClick={restoreSampleData}>
              Reset Sample Data
            </button>
            <span>•</span>
            <button className="text-link-btn" onClick={() => setActiveTab('calendar')}>
              Calendar
            </button>
            <span>•</span>
            <button className="text-link-btn" onClick={() => setActiveTab('tasks')}>
              Tasks
            </button>
            <span>•</span>
            <button className="text-link-btn" onClick={() => setActiveTab('timer')}>
              Timer
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
