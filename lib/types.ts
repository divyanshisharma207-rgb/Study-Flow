export type SessionCategory = 'class' | 'study' | 'exam'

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
  subject?: string
  category: SessionCategory
  color: SessionColor
  weekOffset: number
  dayIndex: number
  timeSlot: '09:00' | '11:30' | '14:00' | '17:00'
  durationMinutes: number
  completed: boolean
  inProgress?: boolean
}

export type TaskStatus = 'to-do' | 'in progress' | 'done'
export type TaskPriority = 'High' | 'Medium' | 'Low'
export type TaskKind = 'task' | 'assignment' | 'lab'
export type SubmissionStatus = 'pending' | 'submitted' | 'graded'

export interface TaskItem {
  id: string
  title: string
  subject: string
  deadline: string
  priority: TaskPriority
  status: TaskStatus
  scheduledDayIndex?: number
  scheduledTimeSlot?: '09:00' | '11:30' | '14:00' | '17:00'
  kind?: TaskKind
  submissionStatus?: SubmissionStatus
  marksObtained?: number
  maxMarks?: number
  teacherFeedback?: string
}

export interface SyllabusTopic {
  id: string
  title: string
  completed: boolean
  lastStudiedAt?: string
  nextReviewAt?: string
  intervalDays?: number
  latestQuizScore?: number
  needsRevision?: boolean
}

export interface SubjectItem {
  id: string
  name: string
  color: string
  topics: SyllabusTopic[]
}

export interface StudyGoal {
  id: string
  title: string
  subject: string
  period: 'daily' | 'weekly'
  currentHours: number
  targetHours: number
}

export interface StudyLogEntry {
  id: string
  subject: string
  minutes: number
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening' | 'Night'
  mode: 'pomodoro' | 'open' | 'manual'
  createdAt: string
}

export interface NoteItem {
  id: string
  subject: string
  title: string
  content: string
  updatedAt: string
}

export interface MockQuestion {
  id: string
  subject: string
  topic: string
  prompt: string
  options: string[]
  correctIndex: number
  createdAt: string
}

export interface MockTopicScore {
  topic: string
  correct: number
  total: number
  percentage: number
}

export interface MockTestAttempt {
  id: string
  subject: string
  questionCount: number
  correctAnswers: number
  scorePercent: number
  durationSeconds: number
  topicScores: MockTopicScore[]
  weakTopics: string[]
  createdAt: string
}

export interface RevisionSheet {
  id: string
  subject: string
  content: string
  updatedAt: string
}

export interface DoubtItem {
  id: string
  subject: string
  topic: string
  question: string
  resolved: boolean
  createdAt: string
}

export interface GradeEntry {
  id: string
  subject: string
  marks: number
  maxMarks: number
  credits: number
  updatedAt: string
}

export interface Flashcard {
  id: string
  front: string
  back: string
  difficulty: 'new' | 'learning' | 'mastered'
  nextReviewAt: string
}

export interface FlashcardDeck {
  id: string
  subject: string
  title: string
  cards: Flashcard[]
}

export interface GroupTask {
  id: string
  title: string
  assignee: string
  dueDate: string
  done: boolean
}

export interface GroupNote {
  id: string
  author: string
  title: string
  content: string
  createdAt: string
}

export interface SharedResource {
  id: string
  subject: string
  title: string
  kind: 'link' | 'pdf'
  url: string
  fileName?: string
  uploadedBy: string
  createdAt: string
}

export interface GroupDeadline {
  id: string
  groupName: string
  title: string
  date: string
  dayIndex: number
}

export interface ExamGoal {
  id: string
  subject: string
  title: string
  examDate: string
  examDateLabel: string
  daysLeft: number
  completedHours: number
  targetHours: number
  reminderDays: number[]
  reminderEnabled: boolean
}

export interface FriendActivity {
  id: string
  initials: string
  name: string
  shortName: string
  subject: string
  statusText: string
  streakDays: number
  weeklyHours: number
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

export interface UserWorkspace {
  sessions: StudySession[]
  tasks: TaskItem[]
  subjects: SubjectItem[]
  goals: StudyGoal[]
  studyLogs: StudyLogEntry[]
  notes: NoteItem[]
  decks: FlashcardDeck[]
  mockQuestions: MockQuestion[]
  mockTestAttempts: MockTestAttempt[]
  revisionSheets: RevisionSheet[]
  doubts: DoubtItem[]
  gradeEntries: GradeEntry[]
  exams: ExamGoal[]
  friends: FriendActivity[]
  groupTasks: GroupTask[]
  groupNotes: GroupNote[]
  resources: SharedResource[]
  groupDeadlines: GroupDeadline[]
  todayFocusBonusMinutes: number
  streakDays: number
  weeklyTargetHours: number
  lastImportedIcsUrl: string | null
  importedSummary: { lectures: number; labs: number }
}

export interface StudyTrackStore {
  users: Array<UserAccount & { passwordHash: string }>
  authSessions: Record<string, string>
  workspaces: Record<string, UserWorkspace>
  supportMessages: SupportMessage[]
}

export interface BadgeItem {
  id: string
  title: string
  description: string
  earned: boolean
}

export interface DashboardPayload {
  user: UserAccount | null
  sessions: StudySession[]
  tasks: TaskItem[]
  subjects: SubjectItem[]
  goals: StudyGoal[]
  studyLogs: StudyLogEntry[]
  notes: NoteItem[]
  decks: FlashcardDeck[]
  mockQuestions: MockQuestion[]
  mockTestAttempts: MockTestAttempt[]
  revisionSheets: RevisionSheet[]
  doubts: DoubtItem[]
  gradeEntries: GradeEntry[]
  exams: ExamGoal[]
  friends: FriendActivity[]
  groupTasks: GroupTask[]
  groupNotes: GroupNote[]
  resources: SharedResource[]
  groupDeadlines: GroupDeadline[]
  todayFocusMinutes: number
  weeklyCompletedHours: number
  weeklyTargetHours: number
  streakDays: number
  lastImportedIcsUrl: string | null
  importedSummary: { lectures: number; labs: number }
  analytics: {
    dailyHours: Array<{ day: string; hours: number }>
    subjectHours: Array<{ subject: string; hours: number; color: string }>
    tasksCompletedCount: number
    tasksTotalCount: number
    peakTimeOfDay: string
    badges: BadgeItem[]
  }
}
