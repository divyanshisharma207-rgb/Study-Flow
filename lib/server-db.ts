import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import type { DashboardPayload, StudySession, StudyTrackStore, UserAccount } from './types'

const INITIAL_SESSIONS: StudySession[] = [
  // 09:00 Row (Week 0: Nov 24 – Nov 30, 2026)
  {
    id: 'ses-1',
    title: 'CS 301 · Algorithms',
    subtitle: 'Hall B · 90 min',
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
    category: 'study',
    color: 'focus-amber',
    weekOffset: 0,
    dayIndex: 5,
    timeSlot: '09:00',
    durationMinutes: 60,
    completed: false,
  },

  // 11:30 Row
  {
    id: 'ses-7',
    title: 'Database Systems',
    subtitle: 'Auditorium A · 60m',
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
    category: 'study',
    color: 'focus-blue',
    weekOffset: 0,
    dayIndex: 6,
    timeSlot: '11:30',
    durationMinutes: 45,
    completed: false,
  },

  // 14:00 Row
  {
    id: 'ses-13',
    title: 'Web Dev Sprint',
    subtitle: 'Project sprint · 2h',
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
    title: 'Past Paper Practice',
    subtitle: 'Midterm test · 2h',
    category: 'study',
    color: 'focus-emerald',
    weekOffset: 0,
    dayIndex: 5,
    timeSlot: '14:00',
    durationMinutes: 120,
    completed: false,
  },

  // 17:00 Row
  {
    id: 'ses-19',
    title: 'Study Group: Maya & Alex',
    subtitle: 'Discord room · 90m',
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
    title: 'Library Session: Alex',
    subtitle: 'Campus library · 2h',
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
    category: 'study',
    color: 'focus-amber',
    weekOffset: 0,
    dayIndex: 4,
    timeSlot: '17:00',
    durationMinutes: 45,
    completed: false,
  },

  // Week -1 sample blocks
  {
    id: 'ses-wprev-1',
    title: 'CS 301 · Algorithms',
    subtitle: 'Graph BFS/DFS · 90m',
    category: 'class',
    color: 'class-indigo',
    weekOffset: -1,
    dayIndex: 0,
    timeSlot: '09:00',
    durationMinutes: 90,
    completed: true,
  },
  {
    id: 'ses-wprev-2',
    title: 'Database Systems',
    subtitle: 'ER Diagrams · 60m',
    category: 'class',
    color: 'class-teal',
    weekOffset: -1,
    dayIndex: 2,
    timeSlot: '11:30',
    durationMinutes: 60,
    completed: true,
  },
  {
    id: 'ses-wprev-3',
    title: 'OS Scheduling Lab',
    subtitle: 'Round-robin sim · 2h',
    category: 'study',
    color: 'focus-purple',
    weekOffset: -1,
    dayIndex: 4,
    timeSlot: '14:00',
    durationMinutes: 120,
    completed: true,
  },

  // Week +1 sample blocks
  {
    id: 'ses-wnext-1',
    title: 'DBMS Final Review',
    subtitle: 'Transactions & ACID · 2h',
    category: 'study',
    color: 'focus-emerald',
    weekOffset: 1,
    dayIndex: 1,
    timeSlot: '09:00',
    durationMinutes: 120,
    completed: false,
  },
  {
    id: 'ses-wnext-2',
    title: 'CS 301 · Dynamic Prog.',
    subtitle: 'Hall B · 90 min',
    category: 'class',
    color: 'class-indigo',
    weekOffset: 1,
    dayIndex: 2,
    timeSlot: '11:30',
    durationMinutes: 90,
    completed: false,
  },
]

function createInitialStore(): StudyTrackStore {
  return {
    users: [],
    authSessions: {},
    sessions: INITIAL_SESSIONS.map(s => ({ ...s })),
    exams: [
      {
        id: 'exam-1',
        subject: 'DATABASE SYSTEMS',
        title: 'Final Exam · Dec 16',
        examDateLabel: 'Dec 16',
        daysLeft: 18,
        completedHours: 32,
        targetHours: 40,
      },
    ],
    friends: [
      {
        id: 'friend-1',
        initials: 'A',
        name: 'Alex Kim',
        shortName: 'Alex M.',
        subject: 'Algorithms (52m)',
        statusText: 'Operating Systems · 45m focused',
        streakDays: 14,
        avatarClass: 'a1',
      },
      {
        id: 'friend-2',
        initials: 'M',
        name: 'Maya Patel',
        shortName: 'Maya K.',
        subject: 'Organic Chem (25m)',
        statusText: 'Database Systems · Pomodoro 2/4',
        streakDays: 9,
        avatarClass: 'a2',
      },
    ],
    todayFocusBonusMinutes: 225, // 3h 45m initial
    streakDays: 14,
    weeklyTargetHours: 30,
    lastImportedIcsUrl: 'https://portal.university.edu/calendar/export.ics',
    importedSummary: { lectures: 14, labs: 4 },
    supportMessages: [],
  }
}

function getDbFilePath(): string {
  // Vercel serverless filesystem is read-only outside /tmp
  if (process.env.VERCEL) {
    return '/tmp/studytrack-db.json'
  }
  return path.join(process.cwd(), '.data', 'studytrack-db.json')
}

// Keep a global singleton so hot-reloads in dev and warm serverless invocations share state
const globalForDb = globalThis as unknown as { __studyTrackDb?: StudyTrackStore }

export function readDb(): StudyTrackStore {
  if (globalForDb.__studyTrackDb) {
    return globalForDb.__studyTrackDb
  }

  const dbPath = getDbFilePath()
  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, 'utf8')
      const parsed = JSON.parse(raw) as StudyTrackStore
      if (parsed && Array.isArray(parsed.sessions)) {
        globalForDb.__studyTrackDb = parsed
        return parsed
      }
    }
  } catch {
    // Fall back to initial seed if file cannot be read
  }

  const initial = createInitialStore()
  globalForDb.__studyTrackDb = initial
  writeDb(initial)
  return initial
}

export function writeDb(store: StudyTrackStore): void {
  globalForDb.__studyTrackDb = store
  const dbPath = getDbFilePath()
  try {
    const dir = path.dirname(dbPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(dbPath, JSON.stringify(store, null, 2), 'utf8')
  } catch {
    // Keep in-memory state even if disk write is restricted
  }
}

export function resetDb(): StudyTrackStore {
  const fresh = createInitialStore()
  writeDb(fresh)
  return fresh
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

export function buildDashboardPayload(token: string | undefined, weekOffset = 0): DashboardPayload {
  const db = readDb()
  const user = getUserFromToken(token)
  const weekSessions = db.sessions.filter(s => s.weekOffset === weekOffset)

  const completedWeekMinutes = weekSessions
    .filter(s => s.completed)
    .reduce((sum, s) => sum + s.durationMinutes, 0)

  const weeklyCompletedHours = Number((completedWeekMinutes / 60).toFixed(1))

  return {
    user,
    sessions: weekSessions,
    exams: db.exams,
    friends: db.friends,
    todayFocusMinutes: db.todayFocusBonusMinutes,
    weeklyCompletedHours,
    weeklyTargetHours: db.weeklyTargetHours,
    streakDays: db.streakDays,
    lastImportedIcsUrl: db.lastImportedIcsUrl,
    importedSummary: db.importedSummary,
  }
}
