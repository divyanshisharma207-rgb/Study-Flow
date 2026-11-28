'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft,
  ChevronRight, Circle, Clock3, Command, Flame, GraduationCap,
  LayoutDashboard, Menu, Moon, MoreHorizontal, Plus, Search, Settings,
  Sparkles, Sun, Target, TrendingUp, X, Zap,
} from 'lucide-react'

type Subject = {
  name: string
  color: string
  difficulty: string
  target: number
  progress: number
  exam: string
}

type Task = {
  id: number
  title: string
  subject: string
  type: string
  deadline: string
  priority: string
  hours: number
  status: string
}

type Prefs = {
  dark: boolean
  dailyTarget: number
  studyDuration: number
  breakDuration: number
}

const DEFAULT_SUBJECTS: Subject[] = [
  { name: 'Data Structures', color: '#7467f0', difficulty: 'Advanced', target: 8, progress: 72, exam: 'Dec 12, 2026' },
  { name: 'Database Systems', color: '#26a69a', difficulty: 'Intermediate', target: 6, progress: 58, exam: 'Dec 16, 2026' },
  { name: 'Operating Systems', color: '#f3a23b', difficulty: 'Advanced', target: 7, progress: 46, exam: 'Dec 19, 2026' },
  { name: 'Web Development', color: '#e876a5', difficulty: 'Intermediate', target: 5, progress: 83, exam: 'Dec 22, 2026' },
  { name: 'Mathematics', color: '#5595dc', difficulty: 'Advanced', target: 6, progress: 64, exam: 'Dec 27, 2026' },
]

const DEFAULT_TASKS: Task[] = [
  { id: 1, title: 'Assignment 2: Normalization', subject: 'Database Systems', type: 'Assignment', deadline: 'Today, 11:59 PM', priority: 'High', hours: 2, status: 'In Progress' },
  { id: 2, title: 'Mid-term revision', subject: 'Operating Systems', type: 'Revision', deadline: 'Tomorrow', priority: 'High', hours: 3, status: 'Pending' },
  { id: 3, title: 'Linked list practice set', subject: 'Data Structures', type: 'Practice', deadline: 'Nov 30', priority: 'Medium', hours: 1.5, status: 'Pending' },
  { id: 4, title: 'Mini project: Study tracker', subject: 'Web Development', type: 'Project', deadline: 'Dec 03', priority: 'Medium', hours: 4, status: 'In Progress' },
  { id: 5, title: 'Unit 4 problem set', subject: 'Mathematics', type: 'Practice', deadline: 'Dec 05', priority: 'Low', hours: 2, status: 'Completed' },
]

const DEFAULT_PREFS: Prefs = {
  dark: false,
  dailyTarget: 4,
  studyDuration: 50,
  breakDuration: 10,
}

const NAV_ITEMS = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Subjects', icon: BookOpen },
  { name: 'Tasks', icon: CheckCircle2 },
  { name: 'Timetable', icon: CalendarDays },
  { name: 'Progress', icon: TrendingUp },
  { name: 'Settings', icon: Settings },
]

const SESSIONS = [
  { time: '09:00', end: '10:30', title: 'DSA · Trees & graphs', note: 'Deep focus · 90 min', color: '#7467f0', icon: 'D' },
  { time: '11:00', end: '12:00', title: 'Database Systems', note: 'Review normalization', color: '#26a69a', icon: 'DB' },
  { time: '14:00', end: '15:30', title: 'Operating Systems', note: 'Process scheduling', color: '#f3a23b', icon: 'OS' },
  { time: '16:00', end: '17:00', title: 'Web Development', note: 'Project sprint', color: '#e876a5', icon: 'W' },
]

const WEEK_HOURS = [3.5, 2.4, 4.3, 2.8, 3.7, 1.8, 0.9]
const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const STORAGE_KEY = 'studyflow-data'

export default function StudyFlowApp() {
  const [page, setPage] = useState('Dashboard')
  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS)
  const [tasks, setTasks] = useState(DEFAULT_TASKS)
  const [prefs, setPrefs] = useState(DEFAULT_PREFS)
  const [filter, setFilter] = useState('All')
  const [modal, setModal] = useState<'subject' | 'task' | null>(null)
  const [toast, setToast] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [week, setWeek] = useState(0)
  const [generating, setGenerating] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) return
      const data = JSON.parse(saved)
      if (data.subjects) setSubjects(data.subjects)
      if (data.tasks) setTasks(data.tasks)
      setPrefs({
        dark: data.dark ?? false,
        dailyTarget: data.dailyTarget ?? 4,
        studyDuration: data.studyDuration ?? 50,
        breakDuration: data.breakDuration ?? 10,
      })
    } catch {
      // Ignore corrupt local storage and stick with defaults
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ subjects, tasks, ...prefs }))
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [subjects, tasks, prefs])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const completed = tasks.filter(t => t.status === 'Completed').length
  const openCount = tasks.length - completed
  const overall = Math.round(subjects.reduce((sum, s) => sum + s.progress, 0) / Math.max(subjects.length, 1))

  const visibleTasks = useMemo(() => {
    const q = query.toLowerCase()
    return tasks.filter(t => {
      const matchesQuery = `${t.title} ${t.subject}`.toLowerCase().includes(q)
      const matchesFilter = filter === 'All' || (filter === 'High Priority' ? t.priority === 'High' : t.status === filter)
      return matchesQuery && matchesFilter
    })
  }, [tasks, filter, query])

  function generateSchedule() {
    setGenerating(true)
    window.setTimeout(() => {
      setGenerating(false)
      setToast('Your new study plan is ready!')
    }, 1100)
  }

  function toggleTask(id: number) {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, status: t.status === 'Completed' ? 'Pending' : 'Completed' } : t)))
    setToast('Task status updated successfully')
  }

  function addSubject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const name = String(form.get('name')).trim()
    if (!name) return

    setSubjects(prev => [
      ...prev,
      {
        name,
        color: String(form.get('color')),
        difficulty: String(form.get('difficulty')),
        target: Number(form.get('target')),
        progress: 0,
        exam: 'Not scheduled',
      },
    ])
    setModal(null)
    setToast('Subject added to your planner')
  }

  function addTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const title = String(form.get('title')).trim()
    if (!title) return

    setTasks(prev => [
      {
        id: Date.now(),
        title,
        subject: String(form.get('subject')),
        type: String(form.get('type')),
        deadline: String(form.get('deadline')) || 'No deadline',
        priority: String(form.get('priority')),
        hours: Number(form.get('hours')),
        status: 'Pending',
      },
      ...prev,
    ])
    setModal(null)
    setToast('Task added to your list')
  }

  function goTo(name: string) {
    setPage(name)
    setMobileNav(false)
  }

  function resetData() {
    setSubjects(DEFAULT_SUBJECTS)
    setTasks(DEFAULT_TASKS)
    setPrefs(DEFAULT_PREFS)
    setToast('Demo data restored')
  }

  function updatePref<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    setPrefs(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className={`studyflow ${prefs.dark ? 'theme-dark' : ''}`}>
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Command size={19} strokeWidth={2.6} /></div>
          <span>studyflow</span>
          <span className="brand-dot">.</span>
          <button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {NAV_ITEMS.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-link ${page === name ? 'active' : ''}`}
              onClick={() => goTo(name)}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{name}</span>
              {name === 'Tasks' && <span className="nav-count">{openCount}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="weekly-goal">
            <div className="goal-head">
              <span>Weekly goal</span>
              <Target size={16} />
            </div>
            <strong>18.5 <small>/ 32 hrs</small></strong>
            <div className="goal-track"><span style={{ width: '58%' }} /></div>
            <p>You&apos;re doing great, keep it up!</p>
          </div>
          <div className="user-profile">
            <div className="avatar">R</div>
            <div className="user-copy">
              <strong>Rahul S.</strong>
              <span>Computer Science</span>
            </div>
            <MoreHorizontal size={19} className="user-more" />
          </div>
        </div>
      </aside>

      {mobileNav && <button className="nav-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)} />}

      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              Workspace <ChevronRight size={14} /> <span>{page}</span>
            </div>
          </div>

          <div className="top-actions">
            <label className="searchbox">
              <Search size={16} />
              <input
                aria-label="Search tasks"
                placeholder="Search anything..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <kbd>⌘ K</kbd>
            </label>
            <span className="top-divider" />
            <button className="icon-button" aria-label="Toggle theme" onClick={() => updatePref('dark', !prefs.dark)}>
              {prefs.dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="avatar top-avatar" aria-label="Rahul profile">R</button>
          </div>
        </header>

        <div className="content">
          {page === 'Dashboard' && (
            <Dashboard
              subjects={subjects}
              tasks={tasks}
              completed={completed}
              overall={overall}
              generating={generating}
              onGenerate={generateSchedule}
              onNavigate={goTo}
              onComplete={toggleTask}
            />
          )}
          {page === 'Subjects' && <Subjects subjects={subjects} onAdd={() => setModal('subject')} />}
          {page === 'Tasks' && (
            <Tasks
              tasks={visibleTasks}
              subjects={subjects}
              filter={filter}
              setFilter={setFilter}
              query={query}
              setQuery={setQuery}
              onAdd={() => setModal('task')}
              onComplete={toggleTask}
            />
          )}
          {page === 'Timetable' && (
            <Timetable week={week} setWeek={setWeek} onGenerate={generateSchedule} generating={generating} />
          )}
          {page === 'Progress' && <Progress subjects={subjects} tasks={tasks} overall={overall} completed={completed} />}
          {page === 'Settings' && <SettingsPage prefs={prefs} onUpdate={updatePref} onReset={resetData} />}
        </div>
      </main>

      {modal && (
        <Modal title={modal === 'subject' ? 'Add a subject' : 'Add a new task'} onClose={() => setModal(null)}>
          {modal === 'subject' ? (
            <form onSubmit={addSubject} className="form-grid">
              <label className="field full">
                Subject name
                <input required name="name" placeholder="e.g. Computer Networks" />
              </label>
              <label className="field">
                Difficulty
                <select name="difficulty">
                  <option>Intermediate</option>
                  <option>Beginner</option>
                  <option>Advanced</option>
                </select>
              </label>
              <label className="field">
                Weekly target (hours)
                <input required name="target" type="number" min="1" max="40" defaultValue="5" />
              </label>
              <label className="field full">
                Subject colour
                <div className="color-choice">
                  <input type="color" name="color" defaultValue="#7467f0" />
                  <span>Choose a colour to recognize this subject</span>
                </div>
              </label>
              <div className="form-actions">
                <button type="button" className="button button-quiet" onClick={() => setModal(null)}>Cancel</button>
                <button className="button button-primary">Add subject</button>
              </div>
            </form>
          ) : (
            <form onSubmit={addTask} className="form-grid">
              <label className="field full">
                Task name
                <input required name="title" placeholder="What do you need to work on?" />
              </label>
              <label className="field">
                Subject
                <select name="subject">
                  {subjects.map(s => <option key={s.name}>{s.name}</option>)}
                </select>
              </label>
              <label className="field">
                Task type
                <select name="type">
                  <option>Assignment</option>
                  <option>Revision</option>
                  <option>Practice</option>
                  <option>Project</option>
                  <option>Reading</option>
                </select>
              </label>
              <label className="field">
                Deadline
                <input name="deadline" type="date" />
              </label>
              <label className="field">
                Priority
                <select name="priority">
                  <option>Medium</option>
                  <option>High</option>
                  <option>Low</option>
                </select>
              </label>
              <label className="field full">
                Estimated hours
                <input name="hours" type="number" min="0.5" step="0.5" defaultValue="1" />
              </label>
              <div className="form-actions">
                <button type="button" className="button button-quiet" onClick={() => setModal(null)}>Cancel</button>
                <button className="button button-primary">Add task</button>
              </div>
            </form>
          )}
        </Modal>
      )}

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {toast}
          <button aria-label="Dismiss notification" onClick={() => setToast('')}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}

function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  )
}

function Dashboard({
  subjects,
  tasks,
  completed,
  overall,
  generating,
  onGenerate,
  onNavigate,
  onComplete,
}: {
  subjects: Subject[]
  tasks: Task[]
  completed: number
  overall: number
  generating: boolean
  onGenerate: () => void
  onNavigate: (page: string) => void
  onComplete: (id: number) => void
}) {
  const upcoming = tasks.filter(t => t.status !== 'Completed').slice(0, 3)
  const stats = [
    { icon: <Clock3 />, label: 'Study hours this week', value: '18.5h', detail: 'of 32h weekly goal', trend: '↑ 12%', tone: 'purple' },
    { icon: <CheckCircle2 />, label: 'Tasks completed', value: `${completed + 12}`, detail: 'across all subjects', trend: '↑ 4 this week', tone: 'green' },
    { icon: <CalendarDays />, label: 'Upcoming deadlines', value: `${tasks.filter(t => t.status !== 'Completed').length + 2}`, detail: 'next 7 days', trend: '2 urgent', tone: 'orange' },
    { icon: <TrendingUp />, label: 'Overall progress', value: `${overall}%`, detail: 'semester completion', trend: '↑ 8%', tone: 'blue' },
  ]

  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">FRIDAY, NOVEMBER 28, 2026</div>
          <h1>Good evening, Rahul <span className="wave">✦</span></h1>
          <p>A little progress each day adds up to big results.</p>
        </div>
        <button className="button button-primary generate-button" onClick={onGenerate} disabled={generating}>
          {generating ? <span className="spinner" /> : <Sparkles size={17} />}
          {generating ? 'Building your plan' : 'Generate schedule'}
        </button>
      </div>

      <section className="stats-grid">
        {stats.map(stat => (
          <div className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.tone}`}>{stat.icon}</div>
            <span className="stat-label">{stat.label}</span>
            <div className="stat-number">{stat.value}</div>
            <div className="stat-bottom">
              <span>{stat.detail}</span>
              <span className={`stat-trend ${stat.tone}`}>{stat.trend}</span>
            </div>
          </div>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="panel schedule-panel">
          <div className="panel-heading">
            <div>
              <h2>Today&apos;s schedule</h2>
              <p>Friday, November 28 <span className="today-chip">TODAY</span></p>
            </div>
            <button className="text-button" onClick={() => onNavigate('Timetable')}>
              Full timetable <ChevronRight size={15} />
            </button>
          </div>
          <div className="timeline">
            {SESSIONS.map((session, i) => (
              <div className={`timeline-row ${i === 0 ? 'now-row' : ''}`} key={session.title}>
                <div className="time-label">{session.time}<span>{session.end}</span></div>
                <div className="timeline-line"><i style={{ background: session.color }} /></div>
                <div className="session-card" style={{ '--session-color': session.color } as React.CSSProperties}>
                  <div className="session-icon">{session.icon}</div>
                  <div className="session-copy">
                    <strong>{session.title}</strong>
                    <span>{session.note}</span>
                  </div>
                  <button className="session-check" aria-label={`Complete ${session.title}`} onClick={() => onComplete(i + 1)}>
                    <Circle size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="schedule-footer">
            <Clock3 size={15} />
            <span>Next up in <strong>25 minutes</strong></span>
            <div className="focus-dots"><i /><i /><i /></div>
          </div>
        </section>

        <section className="panel deadlines-panel">
          <div className="panel-heading">
            <div>
              <h2>Upcoming deadlines</h2>
              <p>Stay ahead of the curve</p>
            </div>
            <button className="dots-button" aria-label="More deadline options"><MoreHorizontal size={19} /></button>
          </div>
          <div className="deadline-list">
            {upcoming.map((task, i) => (
              <div className="deadline-item" key={task.id}>
                <div className={`deadline-icon deadline-${i}`}><CalendarDays size={17} /></div>
                <div className="deadline-copy">
                  <strong>{task.title}</strong>
                  <span>{task.subject}</span>
                </div>
                <div className={`deadline-time ${i === 0 ? 'urgent-text' : ''}`}>
                  {i === 0 ? 'Today' : task.deadline.split(',')[0]}
                </div>
              </div>
            ))}
          </div>
          <button className="all-deadlines" onClick={() => onNavigate('Tasks')}>
            View all tasks <ChevronRight size={15} />
          </button>
        </section>

        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Weekly study hours</h2>
              <p>You&apos;re building a great rhythm</p>
            </div>
            <button className="period-select">This week <ChevronDown size={14} /></button>
          </div>
          <div className="chart-summary">
            <strong>18.5 <small>hrs</small></strong>
            <span className="positive-pill"><TrendingUp size={13} /> 12.4%</span>
            <span className="chart-compare">vs. last week</span>
          </div>
          <div className="bar-chart" aria-label="Weekly study hours chart">
            {WEEK_HOURS.map((value, i) => (
              <div className="bar-group" key={i}>
                <div className="bar-track">
                  <div className={`bar ${i === 4 ? 'bar-current' : ''}`} style={{ height: `${(value / 5) * 100}%` }} />
                </div>
                <span>{DAY_LETTERS[i]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel subject-panel">
          <div className="panel-heading">
            <div>
              <h2>Your subjects</h2>
              <p>Progress across this semester</p>
            </div>
            <button className="text-button" onClick={() => onNavigate('Subjects')}>
              All subjects <ChevronRight size={15} />
            </button>
          </div>
          <div className="subject-progress-list">
            {subjects.slice(0, 4).map(s => (
              <div className="subject-progress-row" key={s.name}>
                <span className="subject-dot" style={{ background: s.color }} />
                <span className="subject-name">{s.name}</span>
                <div className="progress-track"><span style={{ width: `${s.progress}%`, background: s.color }} /></div>
                <span className="progress-value">{s.progress}%</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="quote-banner">
        <div className="quote-mark">“</div>
        <div>
          <p>Success is the sum of small efforts, repeated day in and day out.</p>
          <span>— Robert Collier</span>
        </div>
        <div className="quote-art">
          <div className="quote-orbit orbit-one" />
          <div className="quote-orbit orbit-two" />
          <div className="quote-spark">✦</div>
          <div className="quote-book"><BookOpen size={23} /></div>
        </div>
      </section>
    </>
  )
}

function Subjects({ subjects, onAdd }: { subjects: Subject[]; onAdd: () => void }) {
  const totalHours = subjects.reduce((sum, s) => sum + s.target, 0)

  return (
    <>
      <PageHeading
        eyebrow="YOUR LEARNING"
        title="Your subjects"
        description="Every subject, one clear path forward."
        action={<button className="button button-primary" onClick={onAdd}><Plus size={17} /> Add subject</button>}
      />

      <div className="subject-card-grid">
        {subjects.map((s, i) => (
          <article className="subject-card" key={s.name}>
            <div className="subject-card-top">
              <div className="subject-emblem" style={{ background: `${s.color}16`, color: s.color }}>
                <BookOpen size={21} />
              </div>
              <button className="dots-button" aria-label={`Options for ${s.name}`}><MoreHorizontal size={19} /></button>
            </div>
            <h2>{s.name}</h2>
            <div className="subject-meta">
              <span className="difficulty-dot" style={{ background: s.color }} />
              {s.difficulty}
              <span className="meta-separator">·</span>
              <span>{s.target} hrs / week</span>
            </div>
            <div className="subject-card-progress">
              <div><span>Course progress</span><strong>{s.progress}%</strong></div>
              <div className="progress-track"><span style={{ width: `${s.progress}%`, background: s.color }} /></div>
            </div>
            <div className="subject-exam">
              <CalendarDays size={15} />
              <span>Next exam</span>
              <strong>{s.exam}</strong>
            </div>
            <div className="subject-card-footer">
              <span className="subject-card-label" style={{ color: s.color, background: `${s.color}14` }}>
                {i === 0 ? 'In focus' : 'On track'}
              </span>
              <button className="text-button">View details <ChevronRight size={14} /></button>
            </div>
          </article>
        ))}
      </div>

      <div className="subject-tip">
        <Sparkles size={18} />
        <div>
          <strong>Small steps make a big difference</strong>
          <span>You&apos;re studying {totalHours} hours a week across {subjects.length} subjects. Keep your goals balanced!</span>
        </div>
      </div>
    </>
  )
}

function Tasks({
  tasks,
  subjects,
  filter,
  setFilter,
  query,
  setQuery,
  onAdd,
  onComplete,
}: {
  tasks: Task[]
  subjects: Subject[]
  filter: string
  setFilter: (f: string) => void
  query: string
  setQuery: (q: string) => void
  onAdd: () => void
  onComplete: (id: number) => void
}) {
  const filters = ['All', 'Pending', 'In Progress', 'Completed', 'High Priority']
  const highPriorityCount = tasks.filter(t => t.priority === 'High' && t.status !== 'Completed').length
  const completedCount = tasks.filter(t => t.status === 'Completed').length
  const colorOf = (name: string) => subjects.find(s => s.name === name)?.color ?? '#7467f0'

  return (
    <>
      <PageHeading
        eyebrow="STAY ON TRACK"
        title="Tasks & assignments"
        description="One focused task at a time. You've got this."
        action={<button className="button button-primary" onClick={onAdd}><Plus size={17} /> Add task</button>}
      />

      <div className="task-summary-row">
        <div className="task-mini-stat">
          <span className="mini-stat-icon purple"><CheckCircle2 size={17} /></span>
          <span><strong>{tasks.length} tasks</strong><small>across your subjects</small></span>
        </div>
        <div className="task-mini-stat">
          <span className="mini-stat-icon orange"><Flame size={17} /></span>
          <span><strong>{highPriorityCount} high priority</strong><small>need your attention</small></span>
        </div>
        <div className="task-mini-stat">
          <span className="mini-stat-icon green"><Clock3 size={17} /></span>
          <span><strong>{completedCount} completed</strong><small>great work so far</small></span>
        </div>
      </div>

      <section className="panel task-table-panel">
        <div className="task-toolbar">
          <div className="filter-tabs">
            {filters.map(f => (
              <button key={f} className={filter === f ? 'selected' : ''} onClick={() => setFilter(f)}>
                {f}{f === 'All' && <span>{tasks.length}</span>}
              </button>
            ))}
          </div>
          <label className="table-search">
            <Search size={15} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tasks" />
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Deadline</th>
                <th>Priority</th>
                <th>Est. hours</th>
                <th>Status</th>
                <th aria-label="Action" />
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => {
                const done = task.status === 'Completed'
                return (
                  <tr key={task.id} className={done ? 'row-complete' : ''}>
                    <td>
                      <button
                        className={`task-check ${done ? 'checked' : ''}`}
                        onClick={() => onComplete(task.id)}
                        aria-label={`${done ? 'Mark incomplete' : 'Complete'} ${task.title}`}
                      >
                        {done ? <Check size={13} /> : <Circle size={17} />}
                      </button>
                      <strong>{task.title}</strong>
                    </td>
                    <td><span className="table-subject"><i style={{ background: colorOf(task.subject) }} />{task.subject}</span></td>
                    <td>{task.type}</td>
                    <td className="deadline-cell">{task.deadline}</td>
                    <td><span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span></td>
                    <td>{task.hours}h</td>
                    <td><span className={`status status-${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span></td>
                    <td><button className="dots-button" aria-label={`More options for ${task.title}`}><MoreHorizontal size={18} /></button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {tasks.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon"><CheckCircle2 size={24} /></div>
              <strong>All clear for now</strong>
              <p>No tasks match this view. Add a task or try another filter.</p>
            </div>
          )}
        </div>

        <div className="table-footer">
          <span>Showing <strong>{tasks.length}</strong> tasks</span>
          <span>Last updated just now</span>
        </div>
      </section>
    </>
  )
}

function Timetable({
  week,
  setWeek,
  onGenerate,
  generating,
}: {
  week: number
  setWeek: (n: number) => void
  onGenerate: () => void
  generating: boolean
}) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const timeSlots = ['8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM']
  const schedule = [
    { day: 0, start: 1, span: 2, title: 'DSA Practice', color: '#7467f0', pale: '#f0edff' },
    { day: 0, start: 5, span: 2, title: 'Math Problems', color: '#5595dc', pale: '#eaf3fd' },
    { day: 1, start: 2, span: 2, title: 'DBMS Revision', color: '#26a69a', pale: '#e7f7f4' },
    { day: 1, start: 6, span: 2, title: 'Web Project', color: '#e876a5', pale: '#fff0f5' },
    { day: 2, start: 1, span: 2, title: 'OS Notes', color: '#f3a23b', pale: '#fff6e9' },
    { day: 2, start: 4, span: 2, title: 'DSA Practice', color: '#7467f0', pale: '#f0edff' },
    { day: 3, start: 2, span: 2, title: 'Math Problems', color: '#5595dc', pale: '#eaf3fd' },
    { day: 3, start: 5, span: 2, title: 'DBMS Revision', color: '#26a69a', pale: '#e7f7f4' },
    { day: 4, start: 1, span: 2, title: 'Web Project', color: '#e876a5', pale: '#fff0f5' },
    { day: 4, start: 4, span: 2, title: 'OS Notes', color: '#f3a23b', pale: '#fff6e9' },
    { day: 5, start: 2, span: 2, title: 'DSA Practice', color: '#7467f0', pale: '#f0edff' },
    { day: 6, start: 5, span: 2, title: 'Weekly Review', color: '#8c9aa9', pale: '#f0f3f6' },
  ]

  return (
    <>
      <PageHeading
        eyebrow="MAKE TIME FOR WHAT MATTERS"
        title="Your timetable"
        description="A balanced week, built around your goals."
        action={
          <button className="button button-primary" onClick={onGenerate} disabled={generating}>
            {generating ? <span className="spinner" /> : <Sparkles size={17} />}
            {generating ? 'Generating...' : 'Generate schedule'}
          </button>
        }
      />

      <section className="panel timetable-panel">
        <div className="timetable-toolbar">
          <div className="week-nav">
            <button className="icon-button" onClick={() => setWeek(week - 1)} aria-label="Previous week"><ChevronLeft size={18} /></button>
            <strong>{week === 0 ? 'Nov 24 – 30, 2026' : `Week ${week > 0 ? '+' : ''}${week} · Nov 24, 2026`}</strong>
            <button className="icon-button" onClick={() => setWeek(week + 1)} aria-label="Next week"><ChevronRight size={18} /></button>
            <button className="button button-quiet today-button" onClick={() => setWeek(0)}>Today</button>
          </div>
          <div className="timetable-caption"><span className="live-dot" /> Your plan at a glance</div>
        </div>

        <div className="timetable-scroll">
          <div className="timetable-grid">
            <div className="time-header">GMT-5</div>
            {days.map((day, i) => (
              <div className={`day-header ${i === 4 && week === 0 ? 'day-today' : ''}`} key={day}>
                <span>{day}</span>
                <strong>{24 + i}</strong>
              </div>
            ))}

            {timeSlots.map((time, row) => (
              <div className="time-row" key={time}>
                <div className="time-slot">{time}</div>
                {days.map((day, col) => (
                  <div className="timetable-cell" key={`${time}-${day}`}>
                    <span className="cell-rule" />
                    {schedule
                      .filter(b => b.day === col && b.start === row)
                      .map(b => (
                        <button
                          className="study-block"
                          key={`${b.title}-${b.day}`}
                          style={{ '--block-color': b.color, '--block-pale': b.pale, '--block-span': b.span } as React.CSSProperties}
                        >
                          <strong>{b.title}</strong>
                          <span>{time} · 90 min</span>
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="timetable-legend">
          <strong>Subjects</strong>
          {DEFAULT_SUBJECTS.map(s => (
            <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>
          ))}
        </div>
      </section>

      <div className="timetable-note">
        <Zap size={17} />
        <span><strong>Make room for breaks.</strong> Your schedule includes focused sessions with time to reset between subjects.</span>
      </div>
    </>
  )
}

function Progress({
  subjects,
  tasks,
  overall,
  completed,
}: {
  subjects: Subject[]
  tasks: Task[]
  overall: number
  completed: number
}) {
  const achievements = [
    { icon: <Zap size={18} />, tone: 'badge-purple', title: 'First task completed', note: "You're off to a great start" },
    { icon: <Flame size={18} />, tone: 'badge-orange', title: '5 hour study streak', note: 'Focused and consistent' },
    { icon: <GraduationCap size={18} />, tone: 'badge-green', title: 'Exam ready', note: "Prepared for what's next" },
  ]

  return (
    <>
      <PageHeading
        eyebrow="YOUR MOMENTUM"
        title="Progress & wins"
        description="Look how far you've come. Keep that energy going."
      />

      <div className="progress-overview">
        <section className="panel overall-card">
          <div className="panel-heading">
            <div><h2>Semester progress</h2><p>You&apos;re making steady progress</p></div>
            <span className="positive-pill"><TrendingUp size={13} /> +8.2%</span>
          </div>
          <div className="overall-content">
            <div className="progress-ring" style={{ '--progress': `${overall}%` } as React.CSSProperties}>
              <div><strong>{overall}%</strong><span>complete</span></div>
            </div>
            <div className="overall-details">
              <span className="eyebrow">YOUR CURRENT PACE</span>
              <h3>Looking good, Rahul.</h3>
              <p>At this pace, you&apos;re on track to reach your semester goals.</p>
              <div className="detail-line">
                <span><i className="detail-dot indigo" />Study hours completed</span>
                <strong>18.5 <small>/ 32 hrs</small></strong>
              </div>
              <div className="detail-line">
                <span><i className="detail-dot green-dot" />Tasks completed</span>
                <strong>{completed + 12} <small>/ {tasks.length + 15}</small></strong>
              </div>
            </div>
          </div>
        </section>

        <section className="streak-card">
          <div className="streak-icon"><Flame size={23} /></div>
          <span className="eyebrow">KEEP THE MOMENTUM</span>
          <strong>7 day streak</strong>
          <p>You&apos;ve studied every day this week. Amazing consistency!</p>
          <div className="streak-days">
            {DAY_LETTERS.map((day, i) => (
              <div key={`${day}-${i}`} className={i < 5 ? 'streak-done' : ''}>
                <span>{day}</span>
                <i>{i < 5 ? <Check size={12} /> : <Circle size={12} />}</i>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="progress-lower">
        <section className="panel">
          <div className="panel-heading">
            <div><h2>Subject mastery</h2><p>How each course is coming along</p></div>
          </div>
          <div className="mastery-list">
            {subjects.map(s => (
              <div className="mastery-row" key={s.name}>
                <div className="mastery-title">
                  <span className="subject-dot" style={{ background: s.color }} />
                  <strong>{s.name}</strong>
                  <span>{s.progress}%</span>
                </div>
                <div className="progress-track"><span style={{ width: `${s.progress}%`, background: s.color }} /></div>
                <div className="mastery-hint">
                  {s.progress > 75 ? 'Excellent progress' : s.progress > 55 ? 'Steady progress' : 'Room to grow'}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel achievements-panel">
          <div className="panel-heading">
            <div><h2>Your achievements</h2><p>Little milestones, big motivation</p></div>
            <span className="achievement-count">3 earned</span>
          </div>
          <div className="achievement-list">
            {achievements.map(item => (
              <div className="achievement-item" key={item.title}>
                <div className={`achievement-badge ${item.tone}`}>{item.icon}</div>
                <div><strong>{item.title}</strong><span>{item.note}</span></div>
                <CheckCircle2 size={17} className="earned-check" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}

function SettingsPage({
  prefs,
  onUpdate,
  onReset,
}: {
  prefs: Prefs
  onUpdate: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void
  onReset: () => void
}) {
  const selectFields = [
    { key: 'studyDuration' as const, label: 'Preferred study duration', hint: 'Length of each focused study session', options: [25, 50, 60, 90], unit: 'minutes' },
    { key: 'breakDuration' as const, label: 'Break duration', hint: 'Time to recharge between sessions', options: [5, 10, 15, 20], unit: 'minutes' },
    { key: 'dailyTarget' as const, label: 'Daily study target', hint: 'How many hours you aim for each day', options: [2, 3, 4, 5, 6], unit: 'hours' },
  ]

  return (
    <>
      <PageHeading eyebrow="MAKE IT YOURS" title="Settings" description="A study space that works the way you do." />

      <div className="settings-layout">
        <div className="settings-main">
          <section className="panel profile-settings">
            <div className="panel-heading">
              <div><h2>Your profile</h2><p>Your personal study space</p></div>
              <button className="button button-quiet small-button">Edit profile</button>
            </div>
            <div className="profile-info">
              <div className="profile-avatar">R</div>
              <div>
                <h3>Rahul Sharma</h3>
                <span>rahul.student@example.com</span>
                <div className="course-pill"><GraduationCap size={14} />B.Sc. Computer Science · Year 3</div>
              </div>
            </div>
          </section>

          <section className="panel preferences-panel">
            <div className="panel-heading">
              <div><h2>Study preferences</h2><p>Set a rhythm that feels right for you</p></div>
            </div>
            {selectFields.map(field => (
              <div className="preference-row" key={field.key}>
                <div><strong>{field.label}</strong><span>{field.hint}</span></div>
                <label className="select-wrap">
                  <select value={prefs[field.key]} onChange={e => onUpdate(field.key, Number(e.target.value))}>
                    {field.options.map(n => <option key={n} value={n}>{n} {field.unit}</option>)}
                  </select>
                  <ChevronDown size={14} />
                </label>
              </div>
            ))}
          </section>

          <section className="panel appearance-panel">
            <div className="panel-heading">
              <div><h2>Appearance</h2><p>Choose a look that feels comfortable</p></div>
            </div>
            <div className="preference-row">
              <div><strong>Dark mode</strong><span>Give your eyes a break in low light</span></div>
              <button
                className={`toggle ${prefs.dark ? 'toggle-on' : ''}`}
                role="switch"
                aria-checked={prefs.dark}
                aria-label="Toggle dark mode"
                onClick={() => onUpdate('dark', !prefs.dark)}
              >
                <i />
              </button>
            </div>
          </section>

          <section className="panel danger-panel">
            <div>
              <h2>Reset demo data</h2>
              <p>Restore your subjects and tasks to their original sample data.</p>
            </div>
            <button className="button button-danger" onClick={onReset}>Reset demo data</button>
          </section>
        </div>

        <aside className="settings-aside">
          <div className="settings-tip">
            <div className="tip-spark"><Sparkles size={18} /></div>
            <h3>Make it yours</h3>
            <p>Your preferences are saved automatically, so your study space is always ready when you are.</p>
            <div className="tip-foot"><CheckCircle2 size={15} />Saved on this device</div>
          </div>
          <div className="version-card">
            <div className="brand-mark small-mark"><Command size={14} /></div>
            <div><strong>StudyFlow</strong><span>Student edition · v1.0</span></div>
          </div>
        </aside>
      </div>
    </>
  )
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="modal-overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">STUDYFLOW PLANNER</span>
            <h2 id="modal-title">{title}</h2>
          </div>
          <button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button>
        </div>
        {children}
      </section>
    </div>
  )
}
