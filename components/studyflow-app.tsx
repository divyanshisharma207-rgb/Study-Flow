'use client'

import React, { useState, useEffect, useMemo } from 'react'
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
  ChevronDown,
  Calendar,
  AlertCircle,
  Filter,
  Sliders,
  CheckSquare,
  Square,
  BookOpen,
  Laptop,
  Zap,
} from 'lucide-react'

// =====================================================================
// DATA TYPES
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
  [dayIndex: number]: number
}

// Sample Data
const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'sub-1', name: 'CS 301 · Algorithms', color: '#4f46e5', targetHours: 8, progressHours: 5.5 },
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
    title: 'LeetCode Graph Traversal Problem Set',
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
  { id: 'ses-1', title: 'Algorithms Lecture & Notes', subjectId: 'sub-1', dayIndex: 0, timeSlot: '09:00', durationMinutes: 90, completed: true },
  { id: 'ses-2', title: 'Database Systems Lab', subjectId: 'sub-2', dayIndex: 0, timeSlot: '11:30', durationMinutes: 90, completed: true },
  { id: 'ses-3', title: 'OS Virtual Memory Study', subjectId: 'sub-3', dayIndex: 1, timeSlot: '14:00', durationMinutes: 90, completed: true },
  { id: 'ses-4', title: 'Web Project Sprint', subjectId: 'sub-4', dayIndex: 2, timeSlot: '14:00', durationMinutes: 120, completed: false },
  { id: 'ses-5', title: 'Normalization Problem Set', subjectId: 'sub-2', dayIndex: 3, timeSlot: '09:00', durationMinutes: 90, completed: false },
  { id: 'ses-6', title: 'OS Midterm Revision Session', subjectId: 'sub-3', dayIndex: 4, timeSlot: '11:30', durationMinutes: 120, completed: false },
  { id: 'ses-7', title: 'Algorithms Graph Practice', subjectId: 'sub-1', dayIndex: 4, timeSlot: '14:00', durationMinutes: 90, completed: false },
  { id: 'ses-8', title: 'Calculus Vector Problem Set', subjectId: 'sub-5', dayIndex: 5, timeSlot: '11:30', durationMinutes: 120, completed: false },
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

const STORAGE_KEY = 'studytrack-full-prototype-data'
const DAY_NAMES = ['Mon 24', 'Tue 25', 'Wed 26', 'Thu 27', 'Fri 28', 'Sat 29', 'Sun 30']
const TIME_SLOTS = ['09:00', '11:30', '14:00', '17:00', '19:00']

export default function StudyTrackApp() {
  // Navigation & view states
  const [activePlannerView, setActivePlannerView] = useState<'calendar' | 'tasks' | 'timer' | 'progress' | 'settings'>('calendar')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  // Core Data States with localStorage persistence
  const [subjects, setSubjects] = useState<Subject[]>(DEFAULT_SUBJECTS)
  const [tasks, setTasks] = useState<Task[]>(DEFAULT_TASKS)
  const [sessions, setSessions] = useState<StudySession[]>(DEFAULT_SESSIONS)
  const [availability, setAvailability] = useState<DailyAvailability>(DEFAULT_AVAILABILITY)

  // Focus Timer state
  const [timerSubjectId, setTimerSubjectId] = useState<string>(DEFAULT_SUBJECTS[0]?.id || '')
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60)
  const [timerDurationInitial, setTimerDurationInitial] = useState<number>(25 * 60)
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false)
  const [timerMode, setTimerMode] = useState<'pomo' | 'short' | 'long' | 'deep'>('pomo')

  // Modals state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false)
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null)
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false)

  // Task form fields
  const [taskFormTitle, setTaskFormTitle] = useState('')
  const [taskFormSubjectId, setTaskFormSubjectId] = useState('')
  const [taskFormType, setTaskFormType] = useState<TaskType>('Assignment')
  const [taskFormDeadline, setTaskFormDeadline] = useState('2026-12-05')
  const [taskFormPriority, setTaskFormPriority] = useState<Priority>('High')
  const [taskFormHours, setTaskFormHours] = useState(2.5)

  // Subject form fields
  const [subFormName, setSubFormName] = useState('')
  const [subFormColor, setSubFormColor] = useState('#4f46e5')
  const [subFormHours, setSubFormHours] = useState(6)

  // Session form fields
  const [sesFormTitle, setSesFormTitle] = useState('')
  const [sesFormSubjectId, setSesFormSubjectId] = useState('')
  const [sesFormDay, setSesFormDay] = useState(0)
  const [sesFormTime, setSesFormTime] = useState('09:00')
  const [sesFormDuration, setSesFormDuration] = useState(90)

  // Filter states
  const [taskFilterStatus, setTaskFilterStatus] = useState<string>('All')
  const [taskFilterSubject, setTaskFilterSubject] = useState<string>('All')
  const [taskFilterPriority, setTaskFilterPriority] = useState<string>('All')
  const [calSessionFilter, setCalSessionFilter] = useState<'all' | 'pending' | 'completed'>('all')

  // Load from localStorage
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
      // fallback to initial
    }
  }, [])

  // Save to localStorage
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
      // storage quota or private mode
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

  // Adjust subject progress
  const addProgressToSubject = (subjectId: string, hours: number) => {
    setSubjects(prev =>
      prev.map(s => (s.id === subjectId ? { ...s, progressHours: Number((s.progressHours + hours).toFixed(1)) } : s))
    )
  }

  // Timer Handlers
  const handleStartTimer = () => setIsTimerRunning(true)
  const handlePauseTimer = () => setIsTimerRunning(false)
  const handleResetTimer = () => {
    setIsTimerRunning(false)
    setTimerSecondsLeft(timerDurationInitial)
  }

  const setTimerPreset = (mode: 'pomo' | 'short' | 'long' | 'deep', minutes: number) => {
    setIsTimerRunning(false)
    setTimerMode(mode)
    const secs = minutes * 60
    setTimerDurationInitial(secs)
    setTimerSecondsLeft(secs)
  }

  // Toggle Session completion in calendar
  const toggleSessionComplete = (id: string) => {
    setSessions(prev =>
      prev.map(ses => {
        if (ses.id === id) {
          const newStatus = !ses.completed
          const delta = (ses.durationMinutes / 60) * (newStatus ? 1 : -1)
          addProgressToSubject(ses.subjectId, Number(delta.toFixed(1)))
          return { ...ses, completed: newStatus }
        }
        return ses
      })
    )
    showToast('Session status updated!')
  }

  const deleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    showToast('Session removed from timetable')
  }

  // Task Handlers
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

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
    showToast('Task removed')
  }

  // Subject Handlers
  const deleteSubject = (id: string) => {
    if (subjects.length <= 1) {
      showToast('You must keep at least one subject.')
      return
    }
    setSubjects(prev => prev.filter(s => s.id !== id))
    setTasks(prev => prev.filter(t => t.subjectId !== id))
    setSessions(prev => prev.filter(s => s.subjectId !== id))
    showToast('Subject removed')
  }

  // Smart Schedule Generator
  const generateSmartSchedule = () => {
    const activeTasks = tasks.filter(t => t.status !== 'Completed')
    if (activeTasks.length === 0) {
      showToast('No pending tasks to schedule. Add some assignments or exams first!')
      return
    }

    const priorityWeight = { High: 3, Medium: 2, Low: 1 }
    const sortedTasks = [...activeTasks].sort((a, b) => {
      const pDiff = priorityWeight[b.priority] - priorityWeight[a.priority]
      if (pDiff !== 0) return pDiff
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    })

    const newSessions: StudySession[] = []
    let taskIdx = 0

    for (let day = 0; day < 7; day++) {
      const hoursAvailable = availability[day] || 3
      const maxSlots = Math.min(Math.floor(hoursAvailable / 1.5), TIME_SLOTS.length)

      for (let slot = 0; slot < maxSlots; slot++) {
        const curTask = sortedTasks[taskIdx % sortedTasks.length]
        const subject = subjects.find(s => s.id === curTask.subjectId) || subjects[0]

        newSessions.push({
          id: `gen-${day}-${slot}-${Date.now()}`,
          title: `${curTask.type === 'Exam' ? 'Prep: ' : 'Focus: '}${curTask.title}`,
          subjectId: subject.id,
          taskId: curTask.id,
          dayIndex: day,
          timeSlot: TIME_SLOTS[slot],
          durationMinutes: 90,
          completed: false,
        })
        taskIdx++
      }
    }

    setSessions(newSessions)
    setActivePlannerView('calendar')
    showToast(`✨ Smart Schedule generated! ${newSessions.length} sessions prioritized for your deadlines.`)
  }

  // Restore Default Sample Data
  const restoreSampleData = () => {
    setSubjects(DEFAULT_SUBJECTS)
    setTasks(DEFAULT_TASKS)
    setSessions(DEFAULT_SESSIONS)
    setAvailability(DEFAULT_AVAILABILITY)
    showToast('Sample data restored!')
  }

  // Task Modal Handlers
  const openCreateTaskModal = () => {
    setEditingTask(null)
    setTaskFormTitle('')
    setTaskFormSubjectId(subjects[0]?.id || '')
    setTaskFormType('Assignment')
    setTaskFormDeadline('2026-12-05')
    setTaskFormPriority('High')
    setTaskFormHours(2.5)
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
      showToast('Task updated!')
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
      showToast('New task created!')
    }
    setIsTaskModalOpen(false)
  }

  // Subject Modal Handlers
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

  // Session Modal Handlers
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

  // Statistics
  const totalTargetHours = subjects.reduce((sum, s) => sum + s.targetHours, 0)
  const totalCompletedHours = subjects.reduce((sum, s) => sum + s.progressHours, 0)
  const weeklyCompletionRate = Math.round((totalCompletedHours / Math.max(totalTargetHours, 1)) * 100)
  const pendingTasksCount = tasks.filter(t => t.status !== 'Completed').length
  const totalAvailableWeeklyHours = Object.values(availability).reduce((sum, h) => sum + h, 0)

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60)
    const remain = secs % 60
    return `${String(mins).padStart(2, '0')}:${String(remain).padStart(2, '0')}`
  }

  return (
    <div className="studytrack-site">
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
            <a href="#planner-preview" onClick={() => setActivePlannerView('calendar')}>
              Weekly Planner
            </a>
            <a href="#planner-preview" onClick={() => setActivePlannerView('tasks')}>
              Tasks & Exams ({pendingTasksCount})
            </a>
            <a href="#planner-preview" onClick={() => setActivePlannerView('timer')}>
              Focus Timer
            </a>
            <a href="#planner-preview" onClick={() => setActivePlannerView('progress')}>
              Progress
            </a>
            <a href="#semester-journey">Semester Journey</a>
            <a href="#pricing">Pricing</a>
          </nav>

          <div className="st-nav-actions">
            <button className="st-btn-ghost" onClick={restoreSampleData} title="Reset demo sample data">
              Reset Demo
            </button>
            <a href="#planner-preview" className="st-btn-primary" onClick={generateSmartSchedule}>
              <Sparkles size={15} />
              <span>Generate Schedule</span>
            </a>
            <button
              className="st-mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="st-mobile-menu">
            <a
              href="#planner-preview"
              onClick={() => {
                setActivePlannerView('calendar')
                setMobileMenuOpen(false)
              }}
            >
              📅 Weekly Calendar
            </a>
            <a
              href="#planner-preview"
              onClick={() => {
                setActivePlannerView('tasks')
                setMobileMenuOpen(false)
              }}
            >
              📝 Tasks & Exams ({pendingTasksCount})
            </a>
            <a
              href="#planner-preview"
              onClick={() => {
                setActivePlannerView('timer')
                setMobileMenuOpen(false)
              }}
            >
              ⏱️ Focus Timer
            </a>
            <a
              href="#planner-preview"
              onClick={() => {
                setActivePlannerView('progress')
                setMobileMenuOpen(false)
              }}
            >
              📊 Progress Analytics
            </a>
            <a
              href="#planner-preview"
              onClick={() => {
                setActivePlannerView('settings')
                setMobileMenuOpen(false)
              }}
            >
              ⚙️ Subjects & Availability
            </a>
            <a href="#semester-journey" onClick={() => setMobileMenuOpen(false)}>
              Semester Journey
            </a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>
              Pricing
            </a>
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

      {/* 2. HERO SECTION */}
      <section className="st-hero-section">
        <div className="st-hero-glow" />
        <div className="st-container st-hero-content">
          <div className="st-announcement-chip">
            <span className="chip-badge">Interactive Prototype</span>
            <span>All forms, timer, calendar & persistence working locally</span>
            <Sparkles size={14} className="chip-icon" />
          </div>

          <h1 className="st-hero-headline">
            Stop guessing. <br className="hidden-mobile" />
            <span className="st-gradient-text">Start tracking.</span>
          </h1>

          <p className="st-hero-subhead">
            Import your school or university timetable in seconds, track focused study hours without the guesswork,
            and stay accountable with study friends all semester long.
          </p>

          <div className="st-hero-actions">
            <button className="st-btn-primary st-btn-lg" onClick={generateSmartSchedule}>
              <Sparkles size={17} />
              <span>Generate Smart Schedule</span>
            </button>
            <a href="#planner-preview" className="st-btn-outline st-btn-lg">
              <Play size={15} fill="currentColor" />
              <span>Try Live Planner Below</span>
            </a>
          </div>

          <div className="st-hero-trust-bar">
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald" />
              <span>Free forever basic plan</span>
            </div>
            <div className="trust-divider" />
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald" />
              <span>Saves data locally in your browser</span>
            </div>
            <div className="trust-divider" />
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald" />
              <span>No sign-in or credit card required</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PLANNER PREVIEW SECTION (FULLY FUNCTIONAL PROTOTYPE) */}
      <section id="planner-preview" className="st-planner-section">
        <div className="st-container">
          <div className="st-section-header">
            <span className="st-section-tag">Interactive Working Prototype</span>
            <h2 className="st-section-title">Your complete study planner, ready to use.</h2>
            <p className="st-section-sub">
              Switch between your weekly timetable, task manager, focus timer, and progress metrics. Everything below is
              fully functional and saved to your browser.
            </p>
          </div>

          {/* Large Desktop Planner Frame */}
          <div className="st-planner-frame">
            {/* Window Topbar */}
            <div className="st-window-topbar">
              <div className="st-window-dots">
                <span className="dot dot-red" />
                <span className="dot dot-amber" />
                <span className="dot dot-green" />
              </div>

              <div className="st-window-title">
                <span>Study-Track · Week 8 · Fall Semester 2026</span>
              </div>

              <div className="st-window-actions">
                <span className="live-status-pill">
                  <span className="live-pulse" /> Local Storage Active
                </span>
              </div>
            </div>

            {/* Prototype View Navigation Tabs inside Window */}
            <div className="st-planner-toolbar">
              <div className="planner-tab-buttons">
                <button
                  className={`window-view-tab ${activePlannerView === 'calendar' ? 'active' : ''}`}
                  onClick={() => setActivePlannerView('calendar')}
                >
                  <Calendar size={15} />
                  <span>Weekly Calendar</span>
                </button>
                <button
                  className={`window-view-tab ${activePlannerView === 'tasks' ? 'active' : ''}`}
                  onClick={() => setActivePlannerView('tasks')}
                >
                  <CheckSquare size={15} />
                  <span>Tasks & Exams ({pendingTasksCount})</span>
                </button>
                <button
                  className={`window-view-tab ${activePlannerView === 'timer' ? 'active' : ''}`}
                  onClick={() => setActivePlannerView('timer')}
                >
                  <Clock3 size={15} />
                  <span>Focus Timer</span>
                  {isTimerRunning && <span className="active-dot" />}
                </button>
                <button
                  className={`window-view-tab ${activePlannerView === 'progress' ? 'active' : ''}`}
                  onClick={() => setActivePlannerView('progress')}
                >
                  <TrendingUp size={15} />
                  <span>Progress & Analytics</span>
                </button>
                <button
                  className={`window-view-tab ${activePlannerView === 'settings' ? 'active' : ''}`}
                  onClick={() => setActivePlannerView('settings')}
                >
                  <Sliders size={15} />
                  <span>Subjects & Availability</span>
                </button>
              </div>

              <div className="window-quick-cta">
                <button className="st-btn-small-primary" onClick={generateSmartSchedule}>
                  <Sparkles size={14} /> Auto-Schedule
                </button>
              </div>
            </div>

            {/* Live Stats Row */}
            <div className="st-stat-cards-row">
              {/* Stat 1: Today's Focus */}
              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap indigo">
                    <Clock3 size={17} />
                  </span>
                  <span className="stat-label">Focus Logged</span>
                </div>
                <div className="stat-number">{totalCompletedHours}h</div>
                <div className="stat-foot positive">
                  <span>Across {subjects.length} subjects</span>
                  <span className="pomo-pill">Active</span>
                </div>
              </div>

              {/* Stat 2: Streak */}
              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap amber">
                    <Flame size={17} />
                  </span>
                  <span className="stat-label">Study Streak</span>
                </div>
                <div className="stat-number">14 Days 🔥</div>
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

              {/* Stat 3: Weekly Goal */}
              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap emerald">
                    <Target size={17} />
                  </span>
                  <span className="stat-label">Weekly Target</span>
                </div>
                <div className="stat-number">
                  {totalCompletedHours} <small>/ {totalTargetHours} hrs</small>
                </div>
                <div className="stat-progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min(weeklyCompletionRate, 100)}%` }} />
                </div>
              </div>

              {/* Stat 4: Study Friends Online */}
              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap blue">
                    <Users size={17} />
                  </span>
                  <span className="stat-label">Pending Deadlines</span>
                </div>
                <div className="stat-number">
                  {pendingTasksCount} <small>tasks</small>
                </div>
                <div className="stat-foot text-amber">
                  <span>
                    {tasks.filter(t => t.priority === 'High' && t.status !== 'Completed').length} urgent exams/assignments
                  </span>
                </div>
              </div>
            </div>

            {/* VIEW CONTENT AREA INSIDE WINDOW */}

            {/* TAB 1: WEEKLY CALENDAR VIEW */}
            {activePlannerView === 'calendar' && (
              <div className="window-inner-content">
                {/* Calendar toolbar */}
                <div className="calendar-sub-toolbar">
                  <div className="cal-sub-left">
                    <strong>Week 8: Nov 24 – 30, 2026</strong>
                    <span className="today-badge">TODAY IS FRI 28</span>
                  </div>

                  <div className="cal-sub-filters">
                    <button
                      className={`filter-btn ${calSessionFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setCalSessionFilter('all')}
                    >
                      All ({sessions.length})
                    </button>
                    <button
                      className={`filter-btn ${calSessionFilter === 'pending' ? 'active' : ''}`}
                      onClick={() => setCalSessionFilter('pending')}
                    >
                      Pending ({sessions.filter(s => !s.completed).length})
                    </button>
                    <button
                      className={`filter-btn ${calSessionFilter === 'completed' ? 'active' : ''}`}
                      onClick={() => setCalSessionFilter('completed')}
                    >
                      Completed ({sessions.filter(s => s.completed).length})
                    </button>
                    <button className="st-btn-outline" onClick={openCreateSessionModal}>
                      <Plus size={14} /> Add Session
                    </button>
                  </div>
                </div>

                {/* 7-Day Calendar Grid */}
                <div className="st-calendar-scroll-wrap">
                  <div className="st-calendar-grid">
                    {/* Header Row */}
                    <div className="grid-time-header">Time</div>
                    {DAY_NAMES.map((day, idx) => (
                      <div key={day} className={`grid-day-header ${idx === 4 ? 'is-today' : ''}`}>
                        <span>{day.split(' ')[0]}</span> <strong>{day.split(' ')[1]}</strong>
                        <small>({availability[idx]}h avail)</small>
                        {idx === 4 && <span className="today-chip">TODAY</span>}
                      </div>
                    ))}

                    {/* Hourly Rows */}
                    {TIME_SLOTS.map(slot => (
                      <React.Fragment key={slot}>
                        <div className="grid-time-slot">{slot}</div>
                        {DAY_NAMES.map((_, dayIdx) => {
                          const slotSessions = sessions.filter(
                            s =>
                              s.dayIndex === dayIdx &&
                              s.timeSlot === slot &&
                              (calSessionFilter === 'all' ||
                                (calSessionFilter === 'pending' && !s.completed) ||
                                (calSessionFilter === 'completed' && s.completed))
                          )

                          return (
                            <div key={`${slot}-${dayIdx}`} className="grid-cell">
                              {slotSessions.map(ses => {
                                const subject = subjects.find(s => s.id === ses.subjectId)
                                const color = subject?.color || '#4f46e5'

                                return (
                                  <div
                                    key={ses.id}
                                    className={`calendar-block ${ses.completed ? 'is-completed' : ''}`}
                                    style={{ borderLeftColor: color }}
                                  >
                                    <div className="session-block-top">
                                      <button
                                        className={`session-check-btn ${ses.completed ? 'checked' : ''}`}
                                        onClick={() => toggleSessionComplete(ses.id)}
                                        title={ses.completed ? 'Mark incomplete' : 'Mark complete (adds hours to subject)'}
                                      >
                                        {ses.completed ? <Check size={12} /> : null}
                                      </button>
                                      <strong>{ses.title}</strong>
                                      <button
                                        className="session-delete-btn"
                                        onClick={() => deleteSession(ses.id)}
                                        title="Delete"
                                      >
                                        <X size={12} />
                                      </button>
                                    </div>
                                    <div className="session-block-meta">
                                      <span className="subject-chip" style={{ color }}>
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
                    <h3>No study sessions scheduled for this view</h3>
                    <p>Click "Generate Smart Schedule" to auto-populate study blocks based on your deadlines.</p>
                    <button className="st-btn-primary" onClick={generateSmartSchedule}>
                      <Sparkles size={15} /> Generate Smart Schedule
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: TASKS, ASSIGNMENTS & EXAMS */}
            {activePlannerView === 'tasks' && (
              <div className="window-inner-content">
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
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div className="filter-actions-right">
                    <button className="st-btn-primary" onClick={openCreateTaskModal}>
                      <Plus size={15} /> Add Task or Exam
                    </button>
                  </div>
                </div>

                <div className="tasks-table-wrap">
                  <table className="tasks-table">
                    <thead>
                      <tr>
                        <th style={{ width: '40px' }} />
                        <th>Title</th>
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
                                title="Edit"
                              >
                                <Edit2 size={15} />
                              </button>
                              <button
                                className="icon-action-btn delete"
                                onClick={() => deleteTask(t.id)}
                                title="Delete"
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

            {/* TAB 3: FOCUS TIMER */}
            {activePlannerView === 'timer' && (
              <div className="timer-workspace-layout">
                <div className="timer-main-card">
                  <div className="timer-header">
                    <h2>Distraction-Free Focus Timer</h2>
                    <p>Select a subject and run focused blocks. Time completed logs automatically to that course.</p>
                  </div>

                  <div className="timer-subject-select">
                    <label>Currently Tracking For:</label>
                    <select value={timerSubjectId} onChange={e => setTimerSubjectId(e.target.value)}>
                      {subjects.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.progressHours}h logged)
                        </option>
                      ))}
                    </select>
                  </div>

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
                      className={`preset-btn ${timerMode === 'deep' ? 'active' : ''}`}
                      onClick={() => setTimerPreset('deep', 50)}
                    >
                      Deep Block (50m)
                    </button>
                  </div>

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

                <div className="timer-sidebar">
                  <h3>Subject Hours This Week</h3>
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
                      <strong>Pomodoro Tip:</strong>
                      <p>Complete 4 consecutive focus sessions to earn your daily streak bonus.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: PROGRESS & ANALYTICS */}
            {activePlannerView === 'progress' && (
              <div className="window-inner-content">
                <div className="progress-overview-grid">
                  <div className="analytics-card">
                    <span className="card-eyebrow">SEMESTER PACING</span>
                    <h3>Weekly Study Hours Target</h3>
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
                        <span className="text-emerald">✓ Great momentum! On pace for semester targets.</span>
                      ) : (
                        <span className="text-amber">⚠️ Keep going: {Math.max(0, totalTargetHours - totalCompletedHours)}h remaining.</span>
                      )}
                    </span>
                  </div>

                  <div className="analytics-card">
                    <span className="card-eyebrow">ASSIGNMENTS & EXAMS</span>
                    <h3>Workload Completion</h3>
                    <div className="meter-huge">
                      <strong>{tasks.filter(t => t.status === 'Completed').length}</strong>
                      <small>/ {tasks.length} Done</small>
                    </div>
                    <div className="progress-track-bar large">
                      <div
                        className="fill"
                        style={{
                          width: `${Math.round((tasks.filter(t => t.status === 'Completed').length / Math.max(tasks.length, 1)) * 100)}%`,
                          backgroundColor: '#10b981',
                        }}
                      />
                    </div>
                    <span className="metric-foot">{pendingTasksCount} tasks pending right now.</span>
                  </div>

                  <div className="analytics-card full-width-card">
                    <span className="card-eyebrow">SUBJECT BALANCE & DEFICITS</span>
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

            {/* TAB 5: SUBJECTS & DAILY AVAILABILITY */}
            {activePlannerView === 'settings' && (
              <div className="window-inner-content">
                <div className="settings-split-grid">
                  <div className="settings-section">
                    <div className="sub-sec-head">
                      <h3>Your Subjects</h3>
                      <button className="st-btn-outline" onClick={openCreateSubjectModal}>
                        <Plus size={14} /> Add Subject
                      </button>
                    </div>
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
                              title="Edit"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              className="icon-action-btn delete"
                              onClick={() => deleteSubject(s.id)}
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="settings-section">
                    <h3>Available Study Hours per Day</h3>
                    <p className="setting-hint">
                      Set how many hours you have available for each day. The scheduler uses these limits to prioritize urgent tasks.
                    </p>

                    <div className="availability-inputs-grid">
                      {DAY_NAMES.map((day, idx) => (
                        <div key={day} className="day-avail-box">
                          <label>{day.split(' ')[0]}</label>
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
          </div>
        </div>
      </section>

      {/* 4. SEMESTER JOURNEY SECTION (Features with Dashboard Illustrations) */}
      <section id="semester-journey" className="st-journey-section">
        <div className="st-container">
          <div className="st-section-header">
            <span className="st-section-tag">Semester Journey</span>
            <h2 className="st-section-title">Built for how students actually study.</h2>
            <p className="st-section-sub">
              From syllabus week to final exams, Study-Track keeps your timetable and assignments balanced.
            </p>
          </div>

          <div className="st-features-grid">
            {/* Feature 1 */}
            <div className="st-feature-card">
              <div className="feature-text-block">
                <span className="feature-step-num">01</span>
                <h3>Instant Timetable Import</h3>
                <p>
                  Paste your university ICS calendar link or sync directly with Google Calendar, Apple Calendar, or Outlook.
                  Lectures, labs, and tutorials drop onto your schedule automatically.
                </p>
                <ul className="feature-checklist">
                  <li>
                    <Check size={14} className="text-emerald" /> Auto-updates when classes change
                  </li>
                  <li>
                    <Check size={14} className="text-emerald" /> Differentiates lectures from study blocks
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
                    <span className="input-mock-url">https://portal.university.edu/calendar/export.ics</span>
                    <button className="btn-mock-sync">Sync</button>
                  </div>
                  <div className="mock-sync-result">
                    <div className="sync-chip green">
                      <CheckCircle2 size={13} />
                      <span>14 weekly lectures synced</span>
                    </div>
                    <div className="sync-chip blue">
                      <CheckCircle2 size={13} />
                      <span>4 lab sessions added</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="st-feature-card">
              <div className="feature-text-block">
                <span className="feature-step-num">02</span>
                <h3>Distraction-Free Focus Timer</h3>
                <p>
                  Track study blocks with flexible open-ended tracking or customized Pomodoro intervals. Every minute
                  automatically credits toward the chosen subject.
                </p>
                <div className="timer-mode-toggle">
                  <button className="toggle-pill active" onClick={() => {
                    setActivePlannerView('timer')
                    window.location.hash = '#planner-preview'
                  }}>
                    Try Timer Now →
                  </button>
                </div>
              </div>

              <div className="feature-mock-illustration">
                <div className="mock-timer-card">
                  <div className="timer-ring-mock">
                    <div className="timer-inner">
                      <strong>25:00</strong>
                      <span>Focusing on Algorithms</span>
                    </div>
                  </div>
                  <div className="timer-controls-mock">
                    <span className="btn-timer-action">▶ Start Session</span>
                    <span className="btn-timer-quiet">Skip Break</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="st-feature-card">
              <div className="feature-text-block">
                <span className="feature-step-num">03</span>
                <h3>Friend Accountability & Streaks</h3>
                <p>
                  Studying is easier together. See when your classmates are studying, share streak milestones, and keep
                  each other motivated through midterms and finals.
                </p>
                <ul className="feature-checklist">
                  <li>
                    <Check size={14} className="text-emerald" /> Live study status indicators
                  </li>
                  <li>
                    <Check size={14} className="text-emerald" /> Shared streaks & milestones
                  </li>
                </ul>
              </div>

              <div className="feature-mock-illustration">
                <div className="mock-friends-feed">
                  <div className="feed-header">
                    <strong>Study Circle Activity</strong>
                    <span className="live-dot-green">● 3 studying</span>
                  </div>
                  <div className="feed-row">
                    <div className="friend-badge b1">AK</div>
                    <div className="feed-meta">
                      <strong>Alex Kim</strong>
                      <span>Operating Systems · 45m focused</span>
                    </div>
                    <span className="streak-tag">14d 🔥</span>
                  </div>
                  <div className="feed-row">
                    <div className="friend-badge b2">MK</div>
                    <div className="feed-meta">
                      <strong>Maya Patel</strong>
                      <span>Database Systems · Pomodoro 2/4</span>
                    </div>
                    <span className="streak-tag">9d 🔥</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="st-feature-card">
              <div className="feature-text-block">
                <span className="feature-step-num">04</span>
                <h3>Exam Countdown & Pacing Readiness</h3>
                <p>
                  Set your midterm and final exam dates with target hours. Study-Track computes exactly how many hours per
                  week you need per subject, so you never get caught cramming at 3 AM.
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
                <div className="mock-exam-card">
                  <div className="exam-card-head">
                    <div>
                      <span className="exam-subject-tag">DATABASE SYSTEMS</span>
                      <h4>Final Exam · Dec 16</h4>
                    </div>
                    <div className="countdown-box">
                      <strong>18</strong>
                      <small>Days left</small>
                    </div>
                  </div>
                  <div className="pacing-track-area">
                    <div className="pacing-label">
                      <span>Course Prep Target</span>
                      <strong>32 / 40 hrs (80%)</strong>
                    </div>
                    <div className="stat-progress-bar">
                      <div className="progress-fill emerald" style={{ width: '80%' }} />
                    </div>
                    <div className="pacing-sub">
                      <span>Pacing status:</span>
                      <strong className="text-emerald">On Track (4.5h/week needed)</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 5 */}
            <div className="st-feature-card full-span">
              <div className="feature-text-block">
                <span className="feature-step-num">05</span>
                <h3>Monthly Analytics & Deficit Alerts</h3>
                <p>
                  Get clear breakdowns of your study habits. Spot neglected subjects before they hurt your grade, discover
                  your peak focus times, and celebrate your monthly wins.
                </p>
              </div>

              <div className="feature-mock-illustration chart-span">
                <div className="mock-analytics-grid">
                  <div className="analytics-summary">
                    <span className="analytics-eyebrow">THIS MONTH</span>
                    <strong>112.5 hrs</strong>
                    <span className="trend-good">+14.2% vs last month</span>
                  </div>

                  <div className="analytics-bars-mock">
                    <div className="bar-col">
                      <div className="bar-fill" style={{ height: '78%' }} />
                      <span>CS 301</span>
                    </div>
                    <div className="bar-col">
                      <div className="bar-fill emerald" style={{ height: '62%' }} />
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
                      <strong>Subject Balance Score: 94%</strong>
                      <p>All core courses meet weekly minimum study thresholds.</p>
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
            </p>
          </div>

          <div className="st-pricing-grid">
            <div className="st-pricing-card featured-free">
              <div className="pricing-badge">Popular with Students</div>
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
                  <Check size={16} className="text-emerald" /> Local browser storage persistence
                </li>
              </ul>
              <a href="#planner-preview" className="st-btn-primary full-width">
                Use Free Prototype Now
              </a>
              <span className="pricing-subtext">No credit card or sign-in required</span>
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
                  <Check size={16} className="text-indigo" /> Cross-device cloud sync
                </li>
              </ul>
              <a href="#planner-preview" className="st-btn-outline full-width">
                Explore Premium Preview
              </a>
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
              Join thousands of students who traded study stress for structured progress. Set up your timetable in under two minutes.
            </p>

            <div className="st-cta-buttons">
              <a href="#planner-preview" className="st-btn-primary st-btn-lg" onClick={generateSmartSchedule}>
                <span>Try Prototype Now</span>
                <ArrowRight size={17} />
              </a>
              <a href="#planner-preview" className="st-btn-ghost-dark st-btn-lg" onClick={() => setActivePlannerView('calendar')}>
                View Weekly Timetable
              </a>
            </div>

            <div className="st-cta-reassurance">
              <span>✓ Free forever basic features</span>
              <span>✓ No credit card required</span>
              <span>✓ Saves data locally in your browser</span>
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
              The smart study planner and focus tracker designed to help students stop guessing and start making steady progress.
            </p>
            <div className="st-footer-apps">
              <span className="app-badge">
                <Laptop size={14} /> Web, macOS & Windows
              </span>
            </div>
          </div>

          <div className="st-footer-links-col">
            <h4>Product</h4>
            <a href="#planner-preview" onClick={() => setActivePlannerView('calendar')}>Weekly Planner</a>
            <a href="#planner-preview" onClick={() => setActivePlannerView('tasks')}>Tasks & Exams</a>
            <a href="#planner-preview" onClick={() => setActivePlannerView('timer')}>Focus Timer</a>
            <a href="#planner-preview" onClick={() => setActivePlannerView('progress')}>Progress</a>
            <a href="#planner-preview" onClick={() => setActivePlannerView('settings')}>Availability</a>
          </div>

          <div className="st-footer-links-col">
            <h4>Pricing & Plans</h4>
            <a href="#pricing">Free Forever</a>
            <a href="#pricing">Semester Pass</a>
            <a href="#pricing">Student Discounts</a>
            <a href="#pricing">Campus Access</a>
          </div>

          <div className="st-footer-links-col">
            <h4>Resources & Help</h4>
            <a href="#planner-preview">How to Import ICS</a>
            <a href="#planner-preview">Pomodoro Technique</a>
            <a href="#planner-preview">Exam Countdown Pacing</a>
            <a href="#planner-preview">Community Discord</a>
          </div>

          <div className="st-footer-links-col">
            <h4>Legal</h4>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Security</a>
            <a href="#">Contact Us</a>
          </div>
        </div>

        <div className="st-container st-footer-bottom">
          <p>© 2026 Study-Track. Self-contained student study planner prototype.</p>
          <div className="st-footer-bottom-links">
            <button className="text-link-btn" onClick={restoreSampleData}>
              Reset Sample Data
            </button>
            <span>•</span>
            <a href="#planner-preview">Calendar</a>
            <span>•</span>
            <a href="#planner-preview">Tasks</a>
            <span>•</span>
            <a href="#planner-preview">Timer</a>
          </div>
        </div>
      </footer>

      {/* MODALS */}

      {/* TASK MODAL */}
      {isTaskModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsTaskModalOpen(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingTask ? 'Edit Task or Exam' : 'Add New Task or Exam'}</h3>
              <button className="modal-close" onClick={() => setIsTaskModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveTask} className="modal-form">
              <label>
                Title *
                <input
                  required
                  placeholder="e.g. Chapter 4 Practice Set, Midterm Exam"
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

      {/* SUBJECT MODAL */}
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
                  placeholder="e.g. Artificial Intelligence, Microeconomics"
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

      {/* SESSION MODAL */}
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
                  placeholder="e.g. Deep Work: Algorithm Practice"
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
                  Day of Week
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
                  Add to Calendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toastMessage && (
        <div className="showcase-toast">
          <Sparkles size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}
