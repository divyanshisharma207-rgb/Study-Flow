export type SessionCategory = 'class' | 'study'

export type SessionColor =
  | 'class-indigo'
  | 'class-teal'
  | 'class-amber'
  | 'class-cyan'
  | 'focus-purple'
  | 'focus-emerald'
  | 'focus-rose'
  | 'focus-blue'
  | 'focus-amber'

export interface StudySession {
  id: string
  title: string
  subtitle: string
  category: SessionCategory
  color: SessionColor
  weekOffset: number // 0 = Nov 24–30, -1 = Nov 17–23, +1 = Dec 1–7
  dayIndex: number // 0 = Mon .. 6 = Sun
  timeSlot: '09:00' | '11:30' | '14:00' | '17:00'
  durationMinutes: number
  completed: boolean
  inProgress?: boolean
}

export interface ExamGoal {
  id: string
  subject: string
  title: string
  examDateLabel: string
  daysLeft: number
  completedHours: number
  targetHours: number
}

export interface FriendActivity {
  id: string
  initials: string
  name: string
  shortName: string
  subject: string
  statusText: string
  streakDays: number
  avatarClass: 'a1' | 'a2' | 'b1' | 'b2'
  nudged?: boolean
}

export interface UserAccount {
  id: string
  name: string
  email: string
  plan: 'free' | 'semester-pass-trial'
  createdAt: string
}

export interface SupportMessage {
  id: string
  name: string
  email: string
  topic: string
  message: string
  createdAt: string
}

export interface StudyTrackStore {
  users: Array<UserAccount & { passwordHash: string }>
  authSessions: Record<string, string> // token -> userId
  sessions: StudySession[]
  exams: ExamGoal[]
  friends: FriendActivity[]
  todayFocusBonusMinutes: number
  streakDays: number
  weeklyTargetHours: number
  lastImportedIcsUrl: string | null
  importedSummary: { lectures: number; labs: number }
  supportMessages: SupportMessage[]
}

export interface DashboardPayload {
  user: UserAccount | null
  sessions: StudySession[]
  exams: ExamGoal[]
  friends: FriendActivity[]
  todayFocusMinutes: number
  weeklyCompletedHours: number
  weeklyTargetHours: number
  streakDays: number
  lastImportedIcsUrl: string | null
  importedSummary: { lectures: number; labs: number }
}
