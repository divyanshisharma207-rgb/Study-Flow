import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import type {
  BadgeItem,
  DashboardPayload,
  StudySession,
  StudyTrackStore,
  UserAccount,
  UserWorkspace,
} from './types'

const INITIAL_SESSIONS: StudySession[] = [
  {
    id: 'ses-1',
    title: 'CS 301 · Algorithms',
    subtitle: 'Hall B · 90 min',
    subject: 'DSA & Algorithms',
    category: 'class',
    color: 'class-indigo',
    weekOffset: 0,
    dayIndex: 0,
    timeSlot: '09:00',
    durationMinutes: 90,
    completed: true,
  },
  {
    id: 'ses-2',
    title: 'DSA Practice Problems',
    subtitle: 'LeetCode trees · 2h',
    subject: 'DSA & Algorithms',
    category: 'study',
    color: 'focus-purple',
    weekOffset: 0,
    dayIndex: 1,
    timeSlot: '09:00',
    durationMinutes: 120,
    completed: true,
  },
  {
    id: 'ses-3',
    title: 'CS 301 · Algorithms',
    subtitle: 'Hall B · 90 min',
    subject: 'DSA & Algorithms',
    category: 'class',
    color: 'class-indigo',
    weekOffset: 0,
    dayIndex: 2,
    timeSlot: '09:00',
    durationMinutes: 90,
    completed: true,
  },
  {
    id: 'ses-4',
    title: 'Math Problem Set 4',
    subtitle: 'Calculus III · 90m',
    subject: 'Mathematics',
    category: 'study',
    color: 'focus-purple',
    weekOffset: 0,
    dayIndex: 3,
    timeSlot: '09:00',
    durationMinutes: 90,
    completed: true,
  },
  {
    id: 'ses-5',
    title: 'CS 301 · Algorithms Lab',
    subtitle: 'Comp Lab 4 · 90 min',
    subject: 'DSA & Algorithms',
    category: 'class',
    color: 'class-indigo',
    weekOffset: 0,
    dayIndex: 4,
    timeSlot: '09:00',
    durationMinutes: 90,
    completed: false,
    inProgress: true,
  },
  {
    id: 'ses-6',
    title: 'Weekend Review',
    subtitle: 'Flashcards · 60m',
    subject: 'Database Systems',
    category: 'study',
    color: 'focus-amber',
    weekOffset: 0,
    dayIndex: 5,
    timeSlot: '09:00',
    durationMinutes: 60,
    completed: false,
  },
  {
    id: 'ses-7',
    title: 'Database Systems',
    subtitle: 'Auditorium A · 60m',
    subject: 'Database Systems',
    category: 'class',
    color: 'class-teal',
    weekOffset: 0,
    dayIndex: 0,
    timeSlot: '11:30',
    durationMinutes: 60,
    completed: true,
  },
  {
    id: 'ses-8',
    title: 'Operating Systems',
    subtitle: 'Lecture 14 · 60m',
    subject: 'Operating Systems',
    category: 'class',
    color: 'class-amber',
    weekOffset: 0,
    dayIndex: 1,
    timeSlot: '11:30',
    durationMinutes: 60,
    completed: true,
  },
  {
    id: 'ses-9',
    title: 'Database Systems',
    subtitle: 'Auditorium A · 60m',
    subject: 'Database Systems',
    category: 'class',
    color: 'class-teal',
    weekOffset: 0,
    dayIndex: 2,
    timeSlot: '11:30',
    durationMinutes: 60,
    completed: true,
  },
  {
    id: 'ses-10',
    title: 'Operating Systems',
    subtitle: 'Lecture 15 · 60m',
    subject: 'Operating Systems',
    category: 'class',
    color: 'class-amber',
    weekOffset: 0,
    dayIndex: 3,
    timeSlot: '11:30',
    durationMinutes: 60,
    completed: true,
  },
  {
    id: 'ses-11',
    title: 'SQL & Normalization',
    subtitle: 'Assignment 2 · 2h',
    subject: 'Database Systems',
    category: 'study',
    color: 'focus-emerald',
    weekOffset: 0,
    dayIndex: 4,
    timeSlot: '11:30',
    durationMinutes: 120,
    completed: false,
  },
  {
    id: 'ses-12',
    title: 'Weekly Pacing Prep',
    subtitle: 'Plan next week · 45m',
    subject: 'Mathematics',
    category: 'study',
    color: 'focus-blue',
    weekOffset: 0,
    dayIndex: 6,
    timeSlot: '11:30',
    durationMinutes: 45,
    completed: false,
  },
  {
    id: 'ses-13',
    title: 'Web Dev Sprint',
    subtitle: 'Project sprint · 2h',
    subject: 'Web Engineering',
    category: 'study',
    color: 'focus-rose',
    weekOffset: 0,
    dayIndex: 0,
    timeSlot: '14:00',
    durationMinutes: 120,
    completed: true,
  },
  {
    id: 'ses-14',
    title: 'Statistics & Probability',
    subtitle: 'Seminar room · 90m',
    subject: 'Mathematics',
    category: 'class',
    color: 'class-cyan',
    weekOffset: 0,
    dayIndex: 1,
    timeSlot: '14:00',
    durationMinutes: 90,
    completed: true,
  },
  {
    id: 'ses-15',
    title: 'Deep Focus: OS Memory',
    subtitle: 'Virtual memory · 90m',
    subject: 'Operating Systems',
    category: 'study',
    color: 'focus-purple',
    weekOffset: 0,
    dayIndex: 2,
    timeSlot: '14:00',
    durationMinutes: 90,
    completed: true,
  },
  {
    id: 'ses-16',
    title: 'Statistics & Probability',
    subtitle: 'Seminar room · 90m',
    subject: 'Mathematics',
    category: 'class',
    color: 'class-cyan',
    weekOffset: 0,
    dayIndex: 3,
    timeSlot: '14:00',
    durationMinutes: 90,
    completed: true,
  },
  {
    id: 'ses-17',
    title: 'Web Dev Sprint',
    subtitle: 'Frontend auth · 90m',
    subject: 'Web Engineering',
    category: 'study',
    color: 'focus-rose',
    weekOffset: 0,
    dayIndex: 4,
    timeSlot: '14:00',
    durationMinutes: 90,
    completed: false,
  },
  {
    id: 'ses-18',
    title: 'DBMS Final Exam Prep',
    subtitle: 'Exam · 2h',
    subject: 'Database Systems',
    category: 'exam',
    color: 'focus-emerald',
    weekOffset: 0,
    dayIndex: 5,
    timeSlot: '14:00',
    durationMinutes: 120,
    completed: false,
  },
  {
    id: 'ses-19',
    title: 'Study Group: Ananya & Aarav',
    subtitle: 'Discord room · 90m',
    subject: 'DSA & Algorithms',
    category: 'study',
    color: 'focus-blue',
    weekOffset: 0,
    dayIndex: 1,
    timeSlot: '17:00',
    durationMinutes: 90,
    completed: true,
  },
  {
    id: 'ses-20',
    title: 'Library Session: Aarav',
    subtitle: 'Campus library · 2h',
    subject: 'Database Systems',
    category: 'study',
    color: 'focus-blue',
    weekOffset: 0,
    dayIndex: 3,
    timeSlot: '17:00',
    durationMinutes: 120,
    completed: true,
  },
  {
    id: 'ses-21',
    title: 'Weekly Recap & Log',
    subtitle: 'Wrap up week · 45m',
    subject: 'Operating Systems',
    category: 'study',
    color: 'focus-amber',
    weekOffset: 0,
    dayIndex: 4,
    timeSlot: '17:00',
    durationMinutes: 45,
    completed: false,
  },
]

export function createInitialWorkspace(): UserWorkspace {
  return {
    sessions: INITIAL_SESSIONS.map(s => ({ ...s })),
    tasks: [
      {
        id: 'tsk-1',
        title: 'BCNF & 3NF Normalization Assignment',
        subject: 'Database Systems',
        deadline: '2026-11-30',
        priority: 'High',
        status: 'in progress',
      },
      {
        id: 'tsk-2',
        title: 'Binary Trees & Dijkstra Problem Set',
        subject: 'DSA & Algorithms',
        deadline: '2026-11-27',
        priority: 'High',
        status: 'to-do',
      },
      {
        id: 'tsk-3',
        title: 'Virtual Memory Page Replacement Lab',
        subject: 'Operating Systems',
        deadline: '2026-12-03',
        priority: 'Medium',
        status: 'to-do',
      },
      {
        id: 'tsk-4',
        title: 'Next.js Auth & API Integration',
        subject: 'Web Engineering',
        deadline: '2026-11-29',
        priority: 'Medium',
        status: 'done',
      },
    ],
    subjects: [
      {
        id: 'sub-1',
        name: 'DSA & Algorithms',
        color: '#4f46e5',
        topics: [
          { id: 'top-1', title: 'Asymptotic Complexity & Recurrences', completed: true, lastStudiedAt: '2026-11-24', nextReviewAt: '2026-11-28', intervalDays: 3 },
          { id: 'top-2', title: 'Trees, Heaps & Tries', completed: true, lastStudiedAt: '2026-11-25', nextReviewAt: '2026-11-29', intervalDays: 3 },
          { id: 'top-3', title: 'Graph Traversal & Shortest Paths', completed: false, nextReviewAt: '2026-11-28', intervalDays: 1 },
          { id: 'top-4', title: 'Dynamic Programming Patterns', completed: false, nextReviewAt: '2026-12-01', intervalDays: 1 },
        ],
      },
      {
        id: 'sub-2',
        name: 'Database Systems',
        color: '#10b981',
        topics: [
          { id: 'top-5', title: 'Relational Algebra & SQL Joins', completed: true, lastStudiedAt: '2026-11-24', nextReviewAt: '2026-12-01', intervalDays: 7 },
          { id: 'top-6', title: 'Functional Dependencies & BCNF', completed: true, lastStudiedAt: '2026-11-27', nextReviewAt: '2026-11-28', intervalDays: 1 },
          { id: 'top-7', title: 'B+ Trees & Indexing', completed: false },
          { id: 'top-8', title: 'Transactions & ACID Concurrency', completed: false },
        ],
      },
      {
        id: 'sub-3',
        name: 'Operating Systems',
        color: '#f59e0b',
        topics: [
          { id: 'top-9', title: 'Processes, Threads & CPU Scheduling', completed: true, lastStudiedAt: '2026-11-26', nextReviewAt: '2026-11-29', intervalDays: 3 },
          { id: 'top-10', title: 'Deadlocks & Semaphores', completed: false },
          { id: 'top-11', title: 'Virtual Memory & Paging', completed: false },
        ],
      },
    ],
    goals: [
      { id: 'goal-1', title: '3 hours of DSA', subject: 'DSA & Algorithms', period: 'daily', currentHours: 2.0, targetHours: 3.0 },
      { id: 'goal-2', title: '8 hours of Database Systems', subject: 'Database Systems', period: 'weekly', currentHours: 5.5, targetHours: 8.0 },
    ],
    studyLogs: [
      { id: 'log-1', subject: 'DSA & Algorithms', minutes: 90, timeOfDay: 'Morning', mode: 'pomodoro', createdAt: '2026-11-28T09:30:00Z' },
      { id: 'log-2', subject: 'Database Systems', minutes: 75, timeOfDay: 'Morning', mode: 'pomodoro', createdAt: '2026-11-28T11:15:00Z' },
      { id: 'log-3', subject: 'Operating Systems', minutes: 60, timeOfDay: 'Afternoon', mode: 'open', createdAt: '2026-11-27T15:00:00Z' },
      { id: 'log-4', subject: 'Web Engineering', minutes: 50, timeOfDay: 'Evening', mode: 'pomodoro', createdAt: '2026-11-26T19:00:00Z' },
    ],
    notes: [
      {
        id: 'note-1',
        subject: 'DSA & Algorithms',
        title: 'Dijkstra vs Bellman-Ford',
        content: '**Dijkstra** requires non-negative edge weights (`O((V+E) log V)` with min-heap).\n- **Bellman-Ford** handles negative weights and detects negative cycles in `O(VE)`.',
        updatedAt: '2026-11-28T09:45:00Z',
      },
      {
        id: 'note-2',
        subject: 'Database Systems',
        title: 'BCNF Checklist',
        content: 'A relation R is in **BCNF** if for every non-trivial FD `X -> Y`, `X` is a superkey.\n- Preserves lossless-join decomposition.',
        updatedAt: '2026-11-27T16:20:00Z',
      },
    ],
    mockQuestions: [],
    mockTestAttempts: [],
    revisionSheets: [],
    doubts: [],
    gradeEntries: [],
    decks: [
      {
        id: 'deck-1',
        subject: 'DSA & Algorithms',
        title: 'Graph & DP Essentials',
        cards: [
          {
            id: 'card-1',
            front: 'What is the time complexity of BFS on an adjacency list?',
            back: 'O(V + E), where V is vertices and E is edges.',
            difficulty: 'mastered',
            nextReviewAt: '2026-12-02',
          },
          {
            id: 'card-2',
            front: 'When is a relation in Boyce-Codd Normal Form (BCNF)?',
            back: 'When for every non-trivial functional dependency X → Y, X is a superkey.',
            difficulty: 'learning',
            nextReviewAt: '2026-11-28',
          },
          {
            id: 'card-3',
            front: 'What causes thrashing in Operating Systems?',
            back: 'Excessive paging when working sets exceed available physical memory frames.',
            difficulty: 'new',
            nextReviewAt: '2026-11-28',
          },
        ],
      },
    ],
    exams: [
      {
        id: 'exam-1',
        subject: 'Database Systems',
        title: 'Final Exam · Dec 16',
        examDate: '2026-12-16',
        examDateLabel: 'Dec 16',
        daysLeft: 18,
        completedHours: 32,
        targetHours: 40,
        reminderDays: [7, 3, 1],
        reminderEnabled: true,
      },
      {
        id: 'exam-2',
        subject: 'DSA & Algorithms',
        title: 'Midterm Assessment · Dec 08',
        examDate: '2026-12-08',
        examDateLabel: 'Dec 08',
        daysLeft: 10,
        completedHours: 14,
        targetHours: 24,
      },
    ],
    friends: [
      {
        id: 'friend-1',
        initials: 'A',
        name: 'Aarav Sharma',
        shortName: 'Aarav S.',
        subject: 'Algorithms (52m)',
        statusText: 'Operating Systems · 45m focused',
        streakDays: 14,
        weeklyHours: 26.5,
        avatarClass: 'a1',
      },
      {
        id: 'friend-2',
        initials: 'A',
        name: 'Ananya Patel',
        shortName: 'Ananya P.',
        subject: 'Organic Chem (25m)',
        statusText: 'Database Systems · Pomodoro 2/4',
        streakDays: 9,
        weeklyHours: 22.0,
        avatarClass: 'a2',
      },
      {
        id: 'friend-3',
        initials: 'R',
        name: 'Rohan Gupta',
        shortName: 'Rohan G.',
        subject: 'Calculus III (40m)',
        statusText: 'Calculus · Review Deck',
        streakDays: 18,
        weeklyHours: 29.0,
        avatarClass: 'b1',
      },
    ],
    groupTasks: [
      { id: 'gt-1', title: 'Design ER Schema for Campus App', assignee: 'Aarav Sharma', dueDate: '2026-11-30', done: true },
      { id: 'gt-2', title: 'Implement REST API Endpoints', assignee: 'You', dueDate: '2026-12-02', done: false },
      { id: 'gt-3', title: 'Write Final Presentation Slides', assignee: 'Ananya Patel', dueDate: '2026-12-05', done: false },
    ],
    groupNotes: [
      {
        id: 'gn-1',
        author: 'Aarav Sharma',
        title: 'DBMS Project Architecture Decisions',
        content: 'Using PostgreSQL + Next.js App Router. Remember to add index on `user_id` before benchmarking.',
        createdAt: '2026-11-28T10:00:00Z',
      },
    ],
    resources: [
      {
        id: 'res-1',
        subject: 'Database Systems',
        title: 'Stanford CS145 Normalization Slides',
        kind: 'link',
        url: 'https://web.stanford.edu/class/cs145/',
        uploadedBy: 'Ananya Patel',
        createdAt: '2026-11-26T14:00:00Z',
      },
      {
        id: 'res-2',
        subject: 'DSA & Algorithms',
        title: 'CLRS Graph Algorithms Cheatsheet.pdf',
        kind: 'pdf',
        url: '#pdf-sample',
        fileName: 'CLRS-Graph-Cheatsheet.pdf',
        uploadedBy: 'You',
        createdAt: '2026-11-27T11:30:00Z',
      },
    ],
    groupDeadlines: [
      { id: 'gd-1', groupName: 'DBMS Team Alpha', title: 'Milestone 2: Schema Freeze', date: '2026-11-30', dayIndex: 6 },
      { id: 'gd-2', groupName: 'Web Eng Squad', title: 'Sprint Demo & Code Review', date: '2026-12-04', dayIndex: 4 },
    ],
    todayFocusBonusMinutes: 225,
    streakDays: 14,
    weeklyTargetHours: 30,
    lastImportedIcsUrl: 'https://portal.university.edu/calendar/export.ics',
    importedSummary: { lectures: 14, labs: 4 },
  }
}

function createInitialStore(): StudyTrackStore {
  return {
    users: [],
    authSessions: {},
    workspaces: {
      demo: createInitialWorkspace(),
    },
    supportMessages: [],
  }
}

function getDbFilePath(): string {
  if (process.env.VERCEL) {
    return '/tmp/studytrack-v2-db.json'
  }
  return path.join(process.cwd(), '.data', 'studytrack-v2-db.json')
}

const globalForDb = globalThis as unknown as { __studyTrackV2Db?: StudyTrackStore }

export function readDb(): StudyTrackStore {
  if (globalForDb.__studyTrackV2Db) {
    return globalForDb.__studyTrackV2Db
  }

  const dbPath = getDbFilePath()
  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, 'utf8')
      const parsed = JSON.parse(raw) as StudyTrackStore
      if (parsed && parsed.workspaces && parsed.workspaces.demo) {
        globalForDb.__studyTrackV2Db = parsed
        return parsed
      }
    }
  } catch {
    // ignore corrupt/missing file
  }

  const initial = createInitialStore()
  globalForDb.__studyTrackV2Db = initial
  writeDb(initial)
  return initial
}

export function writeDb(store: StudyTrackStore): void {
  globalForDb.__studyTrackV2Db = store
  const dbPath = getDbFilePath()
  try {
    const dir = path.dirname(dbPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    const tempPath = `${dbPath}.tmp`
    fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8')
    fs.renameSync(tempPath, dbPath)
  } catch (error) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('Failed to persist Study Flow database:', error)
    }
  }
}

export function resetWorkspace(token: string | undefined): UserWorkspace {
  const db = readDb()
  const key = getWorkspaceKey(db, token)
  db.workspaces[key] = createInitialWorkspace()
  writeDb(db)
  return db.workspaces[key]
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':')
  if (!salt || !key) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const keyBuf = Buffer.from(key, 'hex')
  if (derived.length !== keyBuf.length) return false
  return crypto.timingSafeEqual(derived, keyBuf)
}

export function getUserFromToken(token: string | undefined): UserAccount | null {
  if (!token) return null
  const db = readDb()
  const userId = db.authSessions[token]
  if (!userId) return null
  const found = db.users.find(u => u.id === userId)
  if (!found) return null
  const { passwordHash: _ignored, ...safeUser } = found
  return safeUser
}

export function getWorkspaceKey(db: StudyTrackStore, token: string | undefined): string {
  if (token && db.authSessions[token]) {
    return db.authSessions[token]
  }
  return 'demo'
}

export function getWorkspaceForToken(token: string | undefined): {
  db: StudyTrackStore
  workspaceKey: string
  workspace: UserWorkspace
} {
  const db = readDb()
  const workspaceKey = getWorkspaceKey(db, token)
  if (!db.workspaces[workspaceKey]) {
    db.workspaces[workspaceKey] = createInitialWorkspace()
    writeDb(db)
  }
  const workspace = db.workspaces[workspaceKey]
  workspace.mockQuestions ??= []
  workspace.mockTestAttempts ??= []
  workspace.revisionSheets ??= []
  workspace.doubts ??= []
  workspace.gradeEntries ??= []
  for (const task of workspace.tasks) {
    if (!task.kind) {
      task.kind = /\blab\b/i.test(task.title)
        ? 'lab'
        : /\bassignment\b/i.test(task.title)
          ? 'assignment'
          : 'task'
    }
    if (task.kind !== 'task') task.submissionStatus ??= 'pending'
  }
  for (const exam of workspace.exams) {
    exam.reminderDays ??= [7, 3, 1]
    exam.reminderEnabled ??= true
  }
  return { db, workspaceKey, workspace }
}

export function buildDashboardPayload(token: string | undefined, weekOffset = 0): DashboardPayload {
  const { workspace } = getWorkspaceForToken(token)
  const user = getUserFromToken(token)
  const weekSessions = workspace.sessions.filter(s => s.weekOffset === weekOffset)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  workspace.exams = workspace.exams.map(exam => {
    const examDate = new Date(`${exam.examDate}T00:00:00`)
    const daysLeft = Number.isNaN(examDate.getTime())
      ? exam.daysLeft
      : Math.max(0, Math.ceil((examDate.getTime() - today.getTime()) / 86_400_000))
    return { ...exam, daysLeft }
  })

  const completedWeekMinutes = weekSessions
    .filter(s => s.completed)
    .reduce((sum, s) => sum + s.durationMinutes, 0)

  const weeklyCompletedHours = Number((completedWeekMinutes / 60).toFixed(1))

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const dailyHours = dayNames.map((day, idx) => {
    const mins = weekSessions
      .filter(s => s.dayIndex === idx && s.completed)
      .reduce((sum, s) => sum + s.durationMinutes, 0)
    return { day, hours: Number((mins / 60).toFixed(1)) }
  })

  const subjectMap: Record<string, number> = {}
  for (const s of weekSessions) {
    if (!s.completed) continue
    const subj = s.subject || 'General Study'
    subjectMap[subj] = (subjectMap[subj] || 0) + s.durationMinutes
  }
  const palette = ['#4f46e5', '#10b981', '#f59e0b', '#f43f5e', '#0284c7']
  const subjectHours = Object.entries(subjectMap).map(([subject, mins], idx) => ({
    subject,
    hours: Number((mins / 60).toFixed(1)),
    color: palette[idx % palette.length],
  }))

  const todTotals: Record<string, number> = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 }
  for (const log of workspace.studyLogs) {
    todTotals[log.timeOfDay] = (todTotals[log.timeOfDay] || 0) + log.minutes
  }
  const peakEntry = Object.entries(todTotals).sort((a, b) => b[1] - a[1])[0]
  const peakTimeOfDay = peakEntry && peakEntry[1] > 0 ? peakEntry[0] : 'Morning'

  const tasksCompletedCount = workspace.tasks.filter(t => t.status === 'done').length
  const totalTopicsCompleted = workspace.subjects.reduce(
    (sum, s) => sum + s.topics.filter(t => t.completed).length,
    0
  )

  const badges: BadgeItem[] = [
    {
      id: 'b-streak-7',
      title: '7-Day Streak',
      description: 'Studied 7 consecutive days',
      earned: workspace.streakDays >= 7,
    },
    {
      id: 'b-streak-14',
      title: '14-Day Momentum',
      description: 'Maintained a 2-week study streak',
      earned: workspace.streakDays >= 14,
    },
    {
      id: 'b-deep-20',
      title: '20h Club',
      description: 'Logged 20+ hours in a week',
      earned: weeklyCompletedHours >= 20,
    },
    {
      id: 'b-syllabus',
      title: 'Syllabus Master',
      description: 'Completed 5+ syllabus topics',
      earned: totalTopicsCompleted >= 5,
    },
  ]

  return {
    user,
    sessions: weekSessions,
    tasks: workspace.tasks,
    subjects: workspace.subjects,
    goals: workspace.goals,
    studyLogs: workspace.studyLogs,
    notes: workspace.notes,
    decks: workspace.decks,
    mockQuestions: workspace.mockQuestions,
    mockTestAttempts: workspace.mockTestAttempts,
    revisionSheets: workspace.revisionSheets,
    doubts: workspace.doubts,
    gradeEntries: workspace.gradeEntries,
    exams: workspace.exams,
    friends: workspace.friends,
    groupTasks: workspace.groupTasks,
    groupNotes: workspace.groupNotes,
    resources: workspace.resources,
    groupDeadlines: workspace.groupDeadlines,
    todayFocusMinutes: workspace.todayFocusBonusMinutes,
    weeklyCompletedHours,
    weeklyTargetHours: workspace.weeklyTargetHours,
    streakDays: workspace.streakDays,
    lastImportedIcsUrl: workspace.lastImportedIcsUrl,
    importedSummary: workspace.importedSummary,
    analytics: {
      dailyHours,
      subjectHours,
      tasksCompletedCount,
      tasksTotalCount: workspace.tasks.length,
      peakTimeOfDay,
      badges,
    },
  }
}
