'use client'

import { useState } from 'react'
import {
  CalendarDays,
  Home,
  Plus,
  MessageSquare,
  User,
  Search,
  Mic,
  Bell,
  Menu,
  ChevronDown,
  Check,
  X,
  Sparkles,
  BookOpen,
  ArrowRight,
  Maximize2,
  Columns3,
  Smartphone,
} from 'lucide-react'

// Subject data matching the 2-column gradient cards from Home screen
const SUBJECTS = [
  { id: 'math', name: 'Mathematics', gradient: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)', shadow: 'rgba(99, 102, 241, 0.35)' },
  { id: 'chem', name: 'Chemistry', gradient: 'linear-gradient(135deg, #fb923c 0%, #ea580c 100%)', shadow: 'rgba(234, 88, 12, 0.35)' },
  { id: 'phys', name: 'Physics', gradient: 'linear-gradient(135deg, #c026d3 0%, #db2777 100%)', shadow: 'rgba(219, 39, 119, 0.35)' },
  { id: 'reas', name: 'Reasoning', gradient: 'linear-gradient(135deg, #d97706 0%, #a16207 100%)', shadow: 'rgba(180, 83, 9, 0.35)' },
  { id: 'bio', name: 'Biology', gradient: 'linear-gradient(135deg, #86efac 0%, #22c55e 100%)', shadow: 'rgba(34, 197, 94, 0.35)' },
  { id: 'stat', name: 'Statistics', gradient: 'linear-gradient(135deg, #64748b 0%, #0284c7 100%)', shadow: 'rgba(2, 132, 199, 0.35)' },
  { id: 'cs', name: 'Computer Science', gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', shadow: 'rgba(29, 78, 216, 0.35)' },
  { id: 'econ', name: 'Economics', gradient: 'linear-gradient(135deg, #eab308 0%, #84cc16 100%)', shadow: 'rgba(132, 204, 22, 0.35)' },
]

// Upcoming deadlines matching Lesson Schedule screen
const INITIAL_DEADLINES = [
  {
    id: 1,
    subject: 'Physics',
    badgeBg: '#1e3a8a',
    cardBg: '#e0edff',
    title: 'Physics Midterm',
    date: 'March 18',
    prepPercent: 25,
    progressTrack: '#c7dcfb',
    progressFill: '#1d4ed8',
    textColor: '#1e293b',
    dueToday: false,
  },
  {
    id: 2,
    subject: 'Biology',
    badgeBg: '#14532d',
    cardBg: '#e2f0d9',
    title: 'Bio- Assignment',
    date: 'March 20',
    prepPercent: 70,
    progressTrack: '#c8e6b8',
    progressFill: '#15803d',
    textColor: '#14532d',
    dueToday: false,
  },
  {
    id: 3,
    subject: 'Chemistry',
    badgeBg: '#7c2d12',
    cardBg: '#ffedd5',
    title: 'Lab Report: Organic Synthesis',
    date: 'March 24',
    prepPercent: 45,
    progressTrack: '#fed7aa',
    progressFill: '#ea580c',
    textColor: '#7c2d12',
    dueToday: false,
  },
]

export default function StudyFlowApp() {
  const [activeTab, setActiveTab] = useState<'welcome' | 'home' | 'schedule'>('home')
  const [showAllThree, setShowAllThree] = useState(true)
  const [selectedDay, setSelectedDay] = useState(14)
  const [searchQuery, setSearchQuery] = useState('')
  const [toastMessage, setToastMessage] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [deadlines, setDeadlines] = useState(INITIAL_DEADLINES)
  const [newTitle, setNewTitle] = useState('')
  const [newSubject, setNewSubject] = useState('Mathematics')
  const [newDate, setNewDate] = useState('March 28')

  const showToast = (msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => setToastMessage(''), 3000)
  }

  const handleAddNewTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    const newTask = {
      id: Date.now(),
      subject: newSubject,
      badgeBg: '#4338ca',
      cardBg: '#ede9fe',
      title: newTitle.trim(),
      date: newDate || 'March 30',
      prepPercent: 10,
      progressTrack: '#ddd6fe',
      progressFill: '#6366f1',
      textColor: '#3730a3',
      dueToday: false,
    }

    setDeadlines(prev => [...prev, newTask])
    setIsAddModalOpen(false)
    setNewTitle('')
    showToast('Task added to Lesson Schedule!')
  }

  return (
    <div className="studyflow-showcase-wrapper">
      {/* Top Bar for View Controls & Branding */}
      <header className="showcase-topbar">
        <div className="brand-pill">
          <div className="logo-spark">✦</div>
          <span className="logo-text">
            <strong>Study</strong>Flow
          </span>
          <span className="badge-pill">Mobile UI Suite</span>
        </div>

        <div className="view-switch-tabs">
          <button
            className={`view-switch-btn ${showAllThree ? 'active' : ''}`}
            onClick={() => setShowAllThree(true)}
            title="Display all 3 screens side-by-side"
          >
            <Columns3 size={16} />
            <span>Showcase (3 Screens)</span>
          </button>
          <button
            className={`view-switch-btn ${!showAllThree ? 'active' : ''}`}
            onClick={() => setShowAllThree(false)}
            title="Switch to single interactive phone"
          >
            <Smartphone size={16} />
            <span>Interactive Phone</span>
          </button>
        </div>
      </header>

      {/* Main Showcase Stage */}
      <main className="showcase-stage">
        {showAllThree ? (
          /* Three-screen layout directly matching the attached UI */
          <div className="three-phones-row">
            {/* SCREEN 1: Welcome Screen */}
            <div className="phone-mockup welcome-mockup">
              <PhoneFrame>
                <WelcomeScreen
                  onGetStarted={() => {
                    setActiveTab('home')
                    showToast('Welcome to StudyFlow! 🚀')
                  }}
                />
              </PhoneFrame>
            </div>

            {/* SCREEN 2: Home Screen */}
            <div className="phone-mockup home-mockup">
              <PhoneFrame>
                <HomeScreen
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSubjectClick={sub => showToast(`Selected subject: ${sub}`)}
                  onJoinNow={() => showToast('🎉 Enrolled in StudyFlow Pro with 50% OFF!')}
                  onNavCalendar={() => {
                    setActiveTab('schedule')
                    showToast('Opened Lesson Schedule 📅')
                  }}
                  onNavAdd={() => setIsAddModalOpen(true)}
                />
              </PhoneFrame>
            </div>

            {/* SCREEN 3: Lesson Schedule Screen */}
            <div className="phone-mockup schedule-mockup">
              <PhoneFrame>
                <ScheduleScreen
                  selectedDay={selectedDay}
                  onSelectDay={d => {
                    setSelectedDay(d)
                    showToast(`Selected March ${d}, 2026`)
                  }}
                  deadlines={deadlines}
                  onNavHome={() => {
                    setActiveTab('home')
                    showToast('Returned to Home 🏠')
                  }}
                  onNavAdd={() => setIsAddModalOpen(true)}
                />
              </PhoneFrame>
            </div>
          </div>
        ) : (
          /* Single Interactive Phone with Tab Switcher */
          <div className="single-phone-container">
            <div className="phone-tabs-bar">
              <button
                className={`phone-tab ${activeTab === 'welcome' ? 'active' : ''}`}
                onClick={() => setActiveTab('welcome')}
              >
                1. Welcome
              </button>
              <button
                className={`phone-tab ${activeTab === 'home' ? 'active' : ''}`}
                onClick={() => setActiveTab('home')}
              >
                2. Home Screen
              </button>
              <button
                className={`phone-tab ${activeTab === 'schedule' ? 'active' : ''}`}
                onClick={() => setActiveTab('schedule')}
              >
                3. Lesson Schedule
              </button>
            </div>

            <div className="phone-mockup focused-mockup">
              <PhoneFrame>
                {activeTab === 'welcome' && (
                  <WelcomeScreen
                    onGetStarted={() => {
                      setActiveTab('home')
                      showToast('Welcome to StudyFlow! 🚀')
                    }}
                  />
                )}
                {activeTab === 'home' && (
                  <HomeScreen
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onSubjectClick={sub => showToast(`Selected subject: ${sub}`)}
                    onJoinNow={() => showToast('🎉 Enrolled in StudyFlow Pro with 50% OFF!')}
                    onNavCalendar={() => setActiveTab('schedule')}
                    onNavAdd={() => setIsAddModalOpen(true)}
                  />
                )}
                {activeTab === 'schedule' && (
                  <ScheduleScreen
                    selectedDay={selectedDay}
                    onSelectDay={setSelectedDay}
                    deadlines={deadlines}
                    onNavHome={() => setActiveTab('home')}
                    onNavAdd={() => setIsAddModalOpen(true)}
                  />
                )}
              </PhoneFrame>
            </div>
          </div>
        )}
      </main>

      {/* Modal for "+ Add New Task" */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Study Task</h3>
              <button className="modal-close" onClick={() => setIsAddModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddNewTask} className="modal-form">
              <label>
                Task Title
                <input
                  required
                  placeholder="e.g. Chapter 4 Practice Set"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  autoFocus
                />
              </label>

              <label>
                Subject
                <select value={newSubject} onChange={e => setNewSubject(e.target.value)}>
                  {SUBJECTS.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Due Date
                <input
                  placeholder="e.g. March 28"
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Add to Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toastMessage && (
        <div className="showcase-toast">
          <Sparkles size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  )
}

/* =====================================================================
   PHONE CHASSIS & BEZEL
   ===================================================================== */
function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="iphone-chassis">
      {/* Dynamic Island Notch & Camera */}
      <div className="iphone-island">
        <div className="island-lens" />
      </div>

      {/* Top Status Bar */}
      <div className="iphone-status-bar">
        <span className="status-time">9:41</span>
        <div className="status-icons">
          {/* Signal bars */}
          <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
            <rect x="0" y="7.5" width="3" height="3.5" rx="0.8" />
            <rect x="4.5" y="5" width="3" height="6" rx="0.8" />
            <rect x="9" y="2.5" width="3" height="8.5" rx="0.8" />
            <rect x="13.5" y="0" width="3" height="11" rx="0.8" />
          </svg>
          {/* Wi-Fi */}
          <svg width="15" height="11" viewBox="0 0 16 12" fill="currentColor">
            <path d="M8 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm-4.2-3.8a6 6 0 0 1 8.4 0 .9.9 0 0 0 1.3-1.3 7.8 7.8 0 0 0-11 0 .9.9 0 1 0 1.3 1.3zm-2.8-2.8a10 10 0 0 1 14 0 .9.9 0 0 0 1.3-1.3 11.8 11.8 0 0 0-16.6 0 .9.9 0 0 0 1.3 1.3z" />
          </svg>
          {/* Battery */}
          <svg width="22" height="11" viewBox="0 0 25 12" fill="currentColor">
            <rect x="0.5" y="0.5" width="20" height="11" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1" />
            <rect x="2" y="2" width="14" height="8" rx="2" />
            <path d="M22.5 4.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Phone Screen Viewport */}
      <div className="iphone-screen">{children}</div>

      {/* Home Swipe Indicator */}
      <div className="iphone-home-indicator">
        <div className="home-bar" />
      </div>
    </div>
  )
}

/* =====================================================================
   SCREEN 1: WELCOME SCREEN
   ===================================================================== */
function WelcomeScreen({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <div className="screen-container welcome-screen">
      {/* Background soft wavy shape */}
      <div className="welcome-wave-bg">
        <svg viewBox="0 0 375 420" preserveAspectRatio="none">
          <path
            d="M 0,180 C 70,140 180,240 270,160 C 330,100 375,130 375,130 L 375,420 L 0,420 Z"
            fill="#dbeafe"
            opacity="0.8"
          />
          <path
            d="M 0,220 C 100,160 200,280 300,190 C 345,140 375,170 375,170 L 375,420 L 0,420 Z"
            fill="#eef6ff"
          />
        </svg>
      </div>

      {/* Center Study Illustration (Matching students + giant books) */}
      <div className="welcome-illustration-wrap">
        <StudentStudyIllustration />
      </div>

      {/* Branding & Tagline */}
      <div className="welcome-content">
        <h1 className="welcome-title">
          <span>Study</span>
          <span className="flow-accent">Flow</span>
        </h1>
        <p className="welcome-tagline">Plan. Focus. Achieve.</p>
      </div>

      {/* Bottom Action Area */}
      <div className="welcome-action-bottom">
        <button className="get-started-btn" onClick={onGetStarted}>
          Get Started
        </button>
        <p className="login-link">
          Already have an account? <span onClick={onGetStarted}>Log in</span>
        </p>
      </div>
    </div>
  )
}

/* =====================================================================
   SCREEN 2: HOME SCREEN
   ===================================================================== */
function HomeScreen({
  searchQuery,
  onSearchChange,
  onSubjectClick,
  onJoinNow,
  onNavCalendar,
  onNavAdd,
}: {
  searchQuery: string
  onSearchChange: (q: string) => void
  onSubjectClick: (sub: string) => void
  onJoinNow: () => void
  onNavCalendar: () => void
  onNavAdd: () => void
}) {
  const filteredSubjects = SUBJECTS.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="screen-container home-screen">
      {/* Scrollable Content */}
      <div className="screen-scroll-body">
        {/* Top Header: Avatar + Greeting + Notification */}
        <div className="home-header">
          <div className="user-profile-meta">
            <div className="user-avatar-circle">
              {/* Cute student avatar */}
              <svg width="24" height="24" viewBox="0 0 36 36" fill="none">
                <circle cx="18" cy="18" r="18" fill="#4338ca" />
                <circle cx="18" cy="14" r="6" fill="#fde68a" />
                <path
                  d="M18 20c-5.5 0-10 3.5-10 8h20c0-4.5-4.5-8-10-8z"
                  fill="#c7d2fe"
                />
              </svg>
            </div>
            <h2 className="greeting-text">Hello Tina!</h2>
          </div>

          <button className="header-icon-btn notif-btn" aria-label="Notifications">
            <Bell size={18} />
            <span className="notif-dot" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="search-bar-wrap">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search any Course"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
          />
          <Mic size={16} className="mic-icon" />
        </div>

        {/* Blue Promotional Banner Card with Book Stack */}
        <div className="promo-banner-card">
          <div className="promo-text-side">
            <h3 className="promo-discount">50% OFF</h3>
            <span className="promo-date">11 May–11 Aug</span>
            <button className="promo-join-btn" onClick={onJoinNow}>
              Join Now
            </button>
          </div>
          <div className="promo-art-side">
            <BookStackIllustration />
          </div>
        </div>

        {/* Subject Header */}
        <div className="section-title-row">
          <h3 className="section-heading">Subject</h3>
          <button className="see-all-btn" onClick={() => onSearchChange('')}>
            See all
          </button>
        </div>

        {/* 2-Column Gradient Subject Cards */}
        <div className="subject-grid-2col">
          {filteredSubjects.map(sub => (
            <button
              key={sub.id}
              className="subject-card-btn"
              style={{
                background: sub.gradient,
                boxShadow: `0 6px 16px ${sub.shadow}`,
              }}
              onClick={() => onSubjectClick(sub.name)}
            >
              <span>{sub.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <BottomNavigationBar active="home" onCalendar={onNavCalendar} onAdd={onNavAdd} />
    </div>
  )
}

/* =====================================================================
   SCREEN 3: LESSON SCHEDULE SCREEN
   ===================================================================== */
function ScheduleScreen({
  selectedDay,
  onSelectDay,
  deadlines,
  onNavHome,
  onNavAdd,
}: {
  selectedDay: number
  onSelectDay: (d: number) => void
  deadlines: typeof INITIAL_DEADLINES
  onNavHome: () => void
  onNavAdd: () => void
}) {
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  // March 2026 starts on Sunday (March 1 = Sun)
  const daysInMarch = Array.from({ length: 31 }, (_, i) => i + 1)

  return (
    <div className="screen-container schedule-screen">
      {/* Scrollable Content */}
      <div className="screen-scroll-body">
        {/* Header: Menu + Title + Notif & Avatar */}
        <div className="schedule-header">
          <button className="header-icon-btn menu-btn" aria-label="Menu">
            <Menu size={20} />
          </button>
          <h2 className="schedule-title">Lesson Schedule</h2>
          <div className="schedule-header-actions">
            <button className="header-icon-btn" aria-label="Notifications">
              <Bell size={18} />
            </button>
            <div className="user-avatar-mini">
              <svg width="22" height="22" viewBox="0 0 36 36" fill="none">
                <circle cx="18" cy="18" r="18" fill="#4338ca" />
                <circle cx="18" cy="14" r="6" fill="#fde68a" />
                <path
                  d="M18 20c-5.5 0-10 3.5-10 8h20c0-4.5-4.5-8-10-8z"
                  fill="#c7d2fe"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Monthly Calendar Card */}
        <div className="calendar-card">
          {/* Month & Year Selectors */}
          <div className="calendar-month-row">
            <div className="month-picker">
              <strong>March</strong>
              <ChevronDown size={14} />
            </div>
            <div className="year-picker">
              <strong>2026</strong>
              <ChevronDown size={14} />
            </div>
          </div>

          {/* Weekday headers */}
          <div className="calendar-weekdays">
            {weekDays.map(day => (
              <span key={day}>{day}</span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="calendar-days-grid">
            {daysInMarch.map(day => {
              const isSelected = day === selectedDay
              return (
                <button
                  key={day}
                  className={`day-cell-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => onSelectDay(day)}
                >
                  <span>{day}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Upcoming Deadlines Header */}
        <div className="deadlines-heading-row">
          <h3>Upcoming Deadlines</h3>
        </div>

        {/* Deadlines Cards */}
        <div className="deadlines-list">
          {deadlines.map(item => (
            <div
              key={item.id}
              className="deadline-pill-card"
              style={{ backgroundColor: item.cardBg }}
            >
              {/* Left accent vertical pill */}
              <div
                className="deadline-left-tag"
                style={{ backgroundColor: item.badgeBg }}
              >
                <span>{item.subject}</span>
              </div>

              {/* Deadline details */}
              <div className="deadline-body">
                <h4 className="deadline-card-title">{item.title}</h4>
                <span className="deadline-due-date">{item.date}</span>

                {/* Progress bar */}
                <div className="deadline-progress-row">
                  <div
                    className="deadline-track"
                    style={{ backgroundColor: item.progressTrack }}
                  >
                    <div
                      className="deadline-fill"
                      style={{
                        width: `${item.prepPercent}%`,
                        backgroundColor: item.progressFill,
                      }}
                    />
                  </div>
                  <span className="prep-label">
                    Prep: {item.prepPercent}% Complete
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <BottomNavigationBar active="calendar" onHome={onNavHome} onAdd={onNavAdd} />
    </div>
  )
}

/* =====================================================================
   BOTTOM NAVIGATION BAR (Exact 5 Icons & Placement)
   ===================================================================== */
function BottomNavigationBar({
  active,
  onCalendar,
  onHome,
  onAdd,
}: {
  active: 'calendar' | 'home' | 'add' | 'messages' | 'profile'
  onCalendar?: () => void
  onHome?: () => void
  onAdd?: () => void
}) {
  return (
    <nav className="bottom-nav-bar" aria-label="Main Navigation">
      {/* 1. Calendar */}
      <button
        className={`nav-tab-btn ${active === 'calendar' ? 'active' : ''}`}
        onClick={onCalendar}
        aria-label="Schedule"
      >
        <CalendarDays size={20} strokeWidth={2} />
      </button>

      {/* 2. Home */}
      <button
        className={`nav-tab-btn ${active === 'home' ? 'active' : ''}`}
        onClick={onHome}
        aria-label="Home"
      >
        <Home size={20} strokeWidth={2} />
      </button>

      {/* 3. Center Add (+) */}
      <button className="nav-add-btn" onClick={onAdd} aria-label="Add Task">
        <Plus size={22} strokeWidth={2.5} />
      </button>

      {/* 4. Messages */}
      <button className="nav-tab-btn" aria-label="Messages">
        <MessageSquare size={20} strokeWidth={2} />
      </button>

      {/* 5. Profile */}
      <button className="nav-tab-btn" aria-label="Profile">
        <User size={20} strokeWidth={2} />
      </button>
    </nav>
  )
}

/* =====================================================================
   VECTOR ILLUSTRATIONS MATCHING THE ATTACHED SCREENSHOT
   ===================================================================== */

// 1. Welcome Screen Students & Giant Books Illustration
function StudentStudyIllustration() {
  return (
    <svg
      viewBox="0 0 320 280"
      className="study-students-svg"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Giant standing books on right */}
      <rect x="235" y="70" width="18" height="150" rx="3" fill="#facc15" />
      <rect x="238" y="75" width="12" height="140" rx="2" fill="#eab308" />
      <rect x="253" y="60" width="18" height="160" rx="3" fill="#93c5fd" />
      <rect x="256" y="65" width="12" height="150" rx="2" fill="#60a5fa" />
      <rect x="271" y="90" width="16" height="130" rx="3" fill="#818cf8" />

      {/* Bottom stacked books */}
      <rect x="35" y="195" width="170" height="24" rx="4" fill="#3b82f6" />
      <rect x="40" y="190" width="160" height="7" rx="1" fill="#f8fafc" />
      <rect x="45" y="170" width="150" height="22" rx="4" fill="#e2e8f0" />
      <rect x="50" y="165" width="140" height="6" rx="1" fill="#ffffff" />
      <rect x="55" y="150" width="130" height="16" rx="3" fill="#93c5fd" />

      {/* Speech bubble */}
      <rect x="50" y="85" width="22" height="16" rx="3" fill="#facc15" />
      <polygon points="58,101 62,106 65,101" fill="#facc15" />
      <circle cx="56" cy="93" r="1.5" fill="#ffffff" />
      <circle cx="61" cy="93" r="1.5" fill="#ffffff" />
      <circle cx="66" cy="93" r="1.5" fill="#ffffff" />

      {/* Student 1: sitting on books on left */}
      {/* Head & hair */}
      <circle cx="85" cy="100" r="8" fill="#1e293b" />
      <circle cx="87" cy="101" r="6" fill="#fbcfe8" />
      {/* Hoodie body */}
      <path d="M78 114 c0 -6 16 -6 16 0 l-2 24 l-12 0 z" fill="#ef4444" />
      {/* Arms holding phone */}
      <path d="M80 120 l-10 12 l8 4" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
      <rect x="74" y="132" width="6" height="10" rx="1" fill="#1e293b" />
      {/* Legs dangling */}
      <path d="M80 138 l-16 16 l12 2" stroke="#1e3a8a" strokeWidth="6" strokeLinecap="round" />
      <circle cx="76" cy="156" r="3" fill="#ffffff" />

      {/* Student 2: Girl sitting in middle studying tablet */}
      {/* Hair ponytail */}
      <circle cx="125" cy="136" r="7" fill="#ea580c" />
      <path d="M119 138 c-4 4 -6 10 -4 14" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" />
      <circle cx="127" cy="137" r="5" fill="#fde68a" />
      {/* Torso */}
      <path d="M120 148 c0 -4 14 -4 14 0 l-2 20 l-10 0 z" fill="#1e293b" />
      {/* Arms holding tablet */}
      <path d="M122 152 l8 8 l8 -4" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
      <rect x="135" y="156" width="10" height="7" rx="1" fill="#93c5fd" />
      {/* Legs */}
      <path d="M122 168 l16 10 l12 -2" stroke="#4338ca" strokeWidth="5" strokeLinecap="round" />

      {/* Student 3: Standing on right with laptop */}
      {/* Head */}
      <circle cx="198" cy="88" r="8" fill="#1e293b" />
      <circle cx="196" cy="89" r="6" fill="#fde68a" />
      {/* Torso blue shirt */}
      <path d="M190 102 c0 -6 16 -6 16 0 l-1 38 l-14 0 z" fill="#3b82f6" />
      {/* Arms holding laptop */}
      <path d="M192 108 l14 12 l6 -6" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
      <rect x="204" y="112" width="16" height="10" rx="1.5" fill="#e2e8f0" stroke="#cbd5e1" />
      <rect x="207" y="114" width="10" height="6" fill="#60a5fa" />
      {/* Legs standing casually */}
      <path d="M192 140 l2 45 l-2 30" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" />
      <path d="M204 140 l5 35 l8 40" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" />
      {/* Shoes */}
      <rect x="188" y="215" width="8" height="4" rx="1" fill="#1e293b" />
      <rect x="215" y="215" width="8" height="4" rx="1" fill="#1e293b" />
    </svg>
  )
}

// 2. Home Screen Promo Card Book Stack Illustration
function BookStackIllustration() {
  return (
    <svg
      viewBox="0 0 110 95"
      className="book-stack-svg"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background shadow & soft glow */}
      <ellipse cx="52" cy="86" rx="42" ry="5" fill="#93c5fd" opacity="0.4" />

      {/* Book 1 (Bottom, Coral/Red) */}
      <rect x="18" y="70" width="70" height="12" rx="2" fill="#fb7185" />
      <rect x="22" y="72" width="62" height="8" rx="1" fill="#ffffff" />
      <rect x="16" y="69" width="7" height="14" rx="2" fill="#f43f5e" />

      {/* Book 2 (Green / Teal) */}
      <rect x="24" y="56" width="64" height="12" rx="2" fill="#2dd4bf" />
      <rect x="28" y="58" width="56" height="8" rx="1" fill="#ffffff" />
      <rect x="22" y="55" width="7" height="14" rx="2" fill="#0f766e" />
      {/* Ribbon */}
      <path d="M68 64 l3 10 l-4 -3 l-4 3 l3 -10" fill="#f59e0b" />

      {/* Book 3 (Yellow / Amber) */}
      <rect x="26" y="42" width="58" height="12" rx="2" fill="#fbbf24" />
      <rect x="30" y="44" width="50" height="8" rx="1" fill="#ffffff" />
      <rect x="24" y="41" width="7" height="14" rx="2" fill="#d97706" />

      {/* Book 4 (Top, Navy Blue) */}
      <rect x="28" y="28" width="52" height="12" rx="2" fill="#60a5fa" />
      <rect x="32" y="30" width="44" height="8" rx="1" fill="#ffffff" />
      <rect x="26" y="27" width="7" height="14" rx="2" fill="#2563eb" />
      {/* Ribbon bookmark */}
      <path d="M42 36 l2 12 l-3 -2 l-3 2 l2 -12" fill="#ef4444" />

      {/* Mini potted succulent plant on the side */}
      <path d="M85 74 l2 12 l8 0 l2 -12 z" fill="#f97316" />
      <circle cx="89" cy="71" r="3" fill="#22c55e" />
      <circle cx="93" cy="71" r="3" fill="#16a34a" />
      <circle cx="91" cy="67" r="3" fill="#4ade80" />
    </svg>
  )
}
