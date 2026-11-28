'use client'

import React, { useState } from 'react'
import {
  CalendarDays,
  Clock3,
  Flame,
  Users,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Play,
  Download,
  Calendar,
  Layers,
  TrendingUp,
  Target,
  ShieldCheck,
  ChevronRight,
  Menu,
  X,
  ExternalLink,
  Laptop,
  Check,
  Bell,
  Search,
} from 'lucide-react'

export default function StudyTrackLandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeTimerMode, setActiveTimerMode] = useState<'pomodoro' | 'open'>('pomodoro')
  const [activePlanTab, setActivePlanTab] = useState<'all' | 'classes' | 'study'>('all')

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
            <a href="#planner-preview">Planner Preview</a>
            <a href="#features">Features</a>
            <a href="#semester-journey">Semester Journey</a>
            <a href="#pricing">Pricing</a>
          </nav>

          <div className="st-nav-actions">
            <a href="#signup" className="st-btn-ghost">
              Log in
            </a>
            <a href="#signup" className="st-btn-primary">
              <span>Get Started Free</span>
              <ArrowRight size={15} />
            </a>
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
            <a href="#planner-preview" onClick={() => setMobileMenuOpen(false)}>
              Planner Preview
            </a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>
              Features
            </a>
            <a href="#semester-journey" onClick={() => setMobileMenuOpen(false)}>
              Semester Journey
            </a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>
              Pricing
            </a>
            <div className="st-mobile-cta">
              <a href="#signup" className="st-btn-primary full-width">
                Get Started Free
              </a>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION */}
      <section className="st-hero-section">
        <div className="st-hero-glow" />
        <div className="st-container st-hero-content">
          <div className="st-announcement-chip">
            <span className="chip-badge">New</span>
            <span>Free study planner & timetable tracker for students</span>
            <Sparkles size={14} className="chip-icon" />
          </div>

          <h1 className="st-hero-headline">
            Stop guessing. <br className="hidden-mobile" />
            <span className="st-gradient-text">Start tracking.</span>
          </h1>

          <p className="st-hero-subhead">
            Import your school or university timetable in seconds, track focused study hours without
            the guesswork, and stay accountable with study friends all semester long.
          </p>

          <div className="st-hero-actions">
            <a href="#signup" className="st-btn-primary st-btn-lg">
              <span>Start Planning for Free</span>
              <ArrowRight size={17} />
            </a>
            <a href="#planner-preview" className="st-btn-outline st-btn-lg">
              <Play size={15} fill="currentColor" />
              <span>Explore Weekly Planner</span>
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
              <span>Syncs with Google, Outlook & Apple</span>
            </div>
            <div className="trust-divider" />
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald" />
              <span>No credit card required</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PLANNER PREVIEW SECTION (Centerpiece Interactive Mockup) */}
      <section id="planner-preview" className="st-planner-section">
        <div className="st-container">
          <div className="st-section-header">
            <span className="st-section-tag">Interactive Planner</span>
            <h2 className="st-section-title">Your whole semester at a glance.</h2>
            <p className="st-section-sub">
              Drag classes into place, block out deep study sessions, and watch your weekly hours
              tally up automatically.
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
                <span>Study-Track · Week 8: Fall Semester 2026</span>
              </div>

              <div className="st-window-actions">
                <span className="live-status-pill">
                  <span className="live-pulse" /> Live Syncing
                </span>
              </div>
            </div>

            {/* App Internal Toolbar */}
            <div className="st-planner-toolbar">
              <div className="planner-dates-nav">
                <button className="nav-arrow-btn">‹</button>
                <strong>Nov 24 – Nov 30, 2026</strong>
                <button className="nav-arrow-btn">›</button>
                <span className="today-badge">Today is Fri 28</span>
              </div>

              <div className="planner-filter-pills">
                <button
                  className={`filter-btn ${activePlanTab === 'all' ? 'active' : ''}`}
                  onClick={() => setActivePlanTab('all')}
                >
                  All (18 blocks)
                </button>
                <button
                  className={`filter-btn ${activePlanTab === 'classes' ? 'active' : ''}`}
                  onClick={() => setActivePlanTab('classes')}
                >
                  Lectures & Labs
                </button>
                <button
                  className={`filter-btn ${activePlanTab === 'study' ? 'active' : ''}`}
                  onClick={() => setActivePlanTab('study')}
                >
                  Deep Focus
                </button>
              </div>

              <button className="st-btn-small-primary">+ Log Study Session</button>
            </div>

            {/* Floating Top Stat Cards Row */}
            <div className="st-stat-cards-row">
              {/* Stat 1: Focus Time */}
              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap indigo">
                    <Clock3 size={17} />
                  </span>
                  <span className="stat-label">Today's Focus</span>
                </div>
                <div className="stat-number">3h 45m</div>
                <div className="stat-foot positive">
                  <span>+45m vs yesterday</span>
                  <span className="pomo-pill">Pomodoro</span>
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
                  24.5 <small>/ 30 hrs</small>
                </div>
                <div className="stat-progress-bar">
                  <div className="progress-fill" style={{ width: '82%' }} />
                </div>
              </div>

              {/* Stat 4: Study Friends Online */}
              <div className="st-stat-card">
                <div className="stat-card-head">
                  <span className="stat-icon-wrap blue">
                    <Users size={17} />
                  </span>
                  <span className="stat-label">Friends Studying</span>
                </div>
                <div className="friends-avatars-list">
                  <div className="friend-item">
                    <div className="friend-avatar a1">A</div>
                    <div>
                      <strong>Alex M.</strong>
                      <small>Algorithms (52m)</small>
                    </div>
                  </div>
                  <div className="friend-item">
                    <div className="friend-avatar a2">M</div>
                    <div>
                      <strong>Maya K.</strong>
                      <small>Organic Chem (25m)</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Weekly Calendar Mockup Grid */}
            <div className="st-calendar-scroll-wrap">
              <div className="st-calendar-grid">
                {/* Column Headers */}
                <div className="grid-time-header">Time</div>
                <div className="grid-day-header">
                  <span>Mon</span> <strong>24</strong>
                </div>
                <div className="grid-day-header">
                  <span>Tue</span> <strong>25</strong>
                </div>
                <div className="grid-day-header">
                  <span>Wed</span> <strong>26</strong>
                </div>
                <div className="grid-day-header">
                  <span>Thu</span> <strong>27</strong>
                </div>
                <div className="grid-day-header is-today">
                  <span>Fri</span> <strong>28</strong> <span className="today-chip">TODAY</span>
                </div>
                <div className="grid-day-header weekend">
                  <span>Sat</span> <strong>29</strong>
                </div>
                <div className="grid-day-header weekend">
                  <span>Sun</span> <strong>30</strong>
                </div>

                {/* 09:00 Row */}
                <div className="grid-time-slot">09:00</div>
                <div className="grid-cell">
                  {activePlanTab !== 'study' && (
                    <div className="calendar-block class-indigo">
                      <strong>CS 301 · Algorithms</strong>
                      <span>Hall B · 90 min</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-purple">
                      <strong>DSA Practice Problems</strong>
                      <span>LeetCode trees · 2h</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'study' && (
                    <div className="calendar-block class-indigo">
                      <strong>CS 301 · Algorithms</strong>
                      <span>Hall B · 90 min</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-purple">
                      <strong>Math Problem Set 4</strong>
                      <span>Calculus III · 90m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell current-day-cell">
                  <div className="current-time-line" />
                  {activePlanTab !== 'study' && (
                    <div className="calendar-block class-indigo active-now">
                      <span className="live-pill">IN PROGRESS</span>
                      <strong>CS 301 · Algorithms Lab</strong>
                      <span>Comp Lab 4 · 90 min</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-amber">
                      <strong>Weekend Review</strong>
                      <span>Flashcards · 60m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell empty-cell" />

                {/* 11:30 Row */}
                <div className="grid-time-slot">11:30</div>
                <div className="grid-cell">
                  {activePlanTab !== 'study' && (
                    <div className="calendar-block class-emerald">
                      <strong>Database Systems</strong>
                      <span>Auditorium A · 60m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'study' && (
                    <div className="calendar-block class-amber">
                      <strong>Operating Systems</strong>
                      <span>Lecture 14 · 60m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'study' && (
                    <div className="calendar-block class-emerald">
                      <strong>Database Systems</strong>
                      <span>Auditorium A · 60m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'study' && (
                    <div className="calendar-block class-amber">
                      <strong>Operating Systems</strong>
                      <span>Lecture 15 · 60m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell current-day-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-emerald">
                      <strong>SQL & Normalization</strong>
                      <span>Assignment 2 · 2h</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell empty-cell" />
                <div className="grid-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-cyan">
                      <strong>Weekly Pacing Prep</strong>
                      <span>Plan next week · 45m</span>
                    </div>
                  )}
                </div>

                {/* 14:00 Row */}
                <div className="grid-time-slot">14:00</div>
                <div className="grid-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-rose">
                      <strong>Web Dev Sprint</strong>
                      <span>Project sprint · 2h</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'study' && (
                    <div className="calendar-block class-cyan">
                      <strong>Statistics & Probability</strong>
                      <span>Seminar room · 90m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-purple">
                      <strong>Deep Focus: OS Memory</strong>
                      <span>Virtual memory · 90m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'study' && (
                    <div className="calendar-block class-cyan">
                      <strong>Statistics & Probability</strong>
                      <span>Seminar room · 90m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell current-day-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-rose">
                      <strong>Web Dev Sprint</strong>
                      <span>Frontend auth · 90m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-emerald">
                      <strong>Past Paper Practice</strong>
                      <span>Midterm test · 2h</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell empty-cell" />

                {/* 17:00 Row */}
                <div className="grid-time-slot">17:00</div>
                <div className="grid-cell empty-cell" />
                <div className="grid-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-blue">
                      <strong>Study Group: Maya & Alex</strong>
                      <span>Discord room · 90m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell empty-cell" />
                <div className="grid-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-blue">
                      <strong>Library Session: Alex</strong>
                      <span>Campus library · 2h</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell current-day-cell">
                  {activePlanTab !== 'classes' && (
                    <div className="calendar-block focus-amber">
                      <strong>Weekly Recap & Log</strong>
                      <span>Wrap up week · 45m</span>
                    </div>
                  )}
                </div>
                <div className="grid-cell empty-cell" />
                <div className="grid-cell empty-cell" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SEMESTER JOURNEY SECTION (Key Feature Cards with Dashboard-style Illustrations) */}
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

              {/* Dashboard Illustration: Timetable Sync */}
              <div className="feature-mock-illustration">
                <div className="mock-dialog">
                  <div className="mock-dialog-header">
                    <strong>Import University Timetable</strong>
                    <span className="badge-ics">ICS Link</span>
                  </div>
                  <div className="mock-input-row">
                    <span className="input-mock-url">
                      https://portal.university.edu/calendar/export.ics
                    </span>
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
                    onClick={() => setActiveTimerMode('pomodoro')}
                  >
                    Pomodoro (25/5)
                  </button>
                  <button
                    className={`toggle-pill ${activeTimerMode === 'open' ? 'active' : ''}`}
                    onClick={() => setActiveTimerMode('open')}
                  >
                    Stopwatch Mode
                  </button>
                </div>
              </div>

              {/* Dashboard Illustration: Focus Timer */}
              <div className="feature-mock-illustration">
                <div className="mock-timer-card">
                  <div className="timer-ring-mock">
                    <div className="timer-inner">
                      <strong>{activeTimerMode === 'pomodoro' ? '25:00' : '01:42:15'}</strong>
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

              {/* Dashboard Illustration: Friends Feed */}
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

              {/* Dashboard Illustration: Exam Card */}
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

              {/* Dashboard Illustration: Analytics Chart */}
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
                      <p>All core courses meet weekly minimum thresholds.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRICING SECTION (Clean, Student-Centric Tiers) */}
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
            {/* Tier 1: Free Forever */}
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
                  <Check size={16} className="text-emerald" /> Friend accountability & activity
                </li>
              </ul>
              <a href="#signup" className="st-btn-primary full-width">
                Get Started Free
              </a>
              <span className="pricing-subtext">No credit card required</span>
            </div>

            {/* Tier 2: Premium Semester Pass */}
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
              <a href="#signup" className="st-btn-outline full-width">
                Start 14-Day Free Trial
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
              Join thousands of students who traded study stress for structured progress. Set up
              your timetable in under two minutes.
            </p>

            <div className="st-cta-buttons">
              <a href="#" className="st-btn-primary st-btn-lg">
                <span>Sign Up for Free</span>
                <ArrowRight size={17} />
              </a>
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
            <a href="#planner-preview">Weekly Planner</a>
            <a href="#features">Timetable Sync</a>
            <a href="#features">Focus Timer</a>
            <a href="#features">Friend Accountability</a>
            <a href="#features">Exam Readiness</a>
          </div>

          <div className="st-footer-links-col">
            <h4>Pricing & Plans</h4>
            <a href="#pricing">Free Forever</a>
            <a href="#pricing">Semester Pass</a>
            <a href="#pricing">Student Discounts</a>
            <a href="#pricing">Enterprise & Campus</a>
          </div>

          <div className="st-footer-links-col">
            <h4>Resources & Help</h4>
            <a href="#">Help Center</a>
            <a href="#">How to Import ICS</a>
            <a href="#">Pomodoro Technique</a>
            <a href="#">Student Blog</a>
            <a href="#">Community Discord</a>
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
          <p>© 2026 Study-Track. All rights reserved. Recreated visual mockup for educational reference.</p>
          <div className="st-footer-bottom-links">
            <a href="#">Privacy</a>
            <span>•</span>
            <a href="#">Terms</a>
            <span>•</span>
            <a href="#">Cookies</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
