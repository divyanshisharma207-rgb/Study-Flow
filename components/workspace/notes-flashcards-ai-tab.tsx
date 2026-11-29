'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  BrainCircuit,
  Check,
  CircleHelp,
  FileText,
  Layers,
  Plus,
  RotateCw,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
} from 'lucide-react'
import type {
  DoubtItem,
  FlashcardDeck,
  MockQuestion,
  MockTestAttempt,
  NoteItem,
  RevisionSheet,
  SubjectItem,
} from '@/lib/types'

interface Props {
  subjects: SubjectItem[]
  notes: NoteItem[]
  decks: FlashcardDeck[]
  mockQuestions: MockQuestion[]
  mockTestAttempts: MockTestAttempt[]
  revisionSheets: RevisionSheet[]
  doubts: DoubtItem[]
  onRefresh: () => Promise<void>
  notify: (msg: string, type?: 'ok' | 'err') => void
}

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    const html = line
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
    return <p key={i} className="ws-note-line" dangerouslySetInnerHTML={{ __html: html }} />
  })
}

export function NotesFlashcardsAiTab({
  subjects,
  notes,
  decks,
  mockQuestions,
  mockTestAttempts,
  revisionSheets,
  doubts,
  onRefresh,
  notify,
}: Props) {
  const [noteSubject, setNoteSubject] = useState(subjects[0]?.name || 'DSA & Algorithms')
  const [noteTitle, setNoteTitle] = useState('')
  const [noteContent, setNoteContent] = useState('')

  const activeDeck = decks[0]
  const [cardIndex, setCardIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [cardFront, setCardFront] = useState('')
  const [cardBack, setCardBack] = useState('')

  const [aiMode, setAiMode] = useState<'summarize' | 'quiz' | 'explain'>('summarize')
  const [aiInput, setAiInput] = useState('')
  const [aiOutput, setAiOutput] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [revisionSubject, setRevisionSubject] = useState(subjects[0]?.name || '')
  const [revisionContent, setRevisionContent] = useState('')
  const [doubtSubject, setDoubtSubject] = useState(subjects[0]?.name || '')
  const [doubtTopic, setDoubtTopic] = useState('')
  const [doubtQuestion, setDoubtQuestion] = useState('')
  const [questionTopic, setQuestionTopic] = useState('')
  const [questionSubject, setQuestionSubject] = useState(subjects[0]?.name || '')
  const [questionPrompt, setQuestionPrompt] = useState('')
  const [questionOptions, setQuestionOptions] = useState(['', '', '', ''])
  const [correctIndex, setCorrectIndex] = useState(0)
  const [testSubject, setTestSubject] = useState(subjects[0]?.name || '')
  const [testDurationMinutes, setTestDurationMinutes] = useState(15)
  const [testQuestionCount, setTestQuestionCount] = useState(10)
  const [activeTestQuestions, setActiveTestQuestions] = useState<MockQuestion[]>([])
  const [testAnswers, setTestAnswers] = useState<Record<string, number>>({})
  const testAnswersRef = useRef(testAnswers)
  const [testSecondsLeft, setTestSecondsLeft] = useState(0)
  const [testRunning, setTestRunning] = useState(false)
  const [testSubmitting, setTestSubmitting] = useState(false)
  const [latestTestResult, setLatestTestResult] = useState<MockTestAttempt | null>(null)

  testAnswersRef.current = testAnswers
  const activeRevisionSheet = revisionSheets.find(sheet => sheet.subject === revisionSubject)

  useEffect(() => {
    const defaultSubject = subjects[0]?.name
    if (!defaultSubject) return
    setRevisionSubject(current => current || defaultSubject)
    setDoubtSubject(current => current || defaultSubject)
    setQuestionSubject(current => current || defaultSubject)
    setTestSubject(current => current || defaultSubject)
  }, [subjects])

  useEffect(() => {
    setRevisionContent(activeRevisionSheet?.content || '')
  }, [revisionSubject, activeRevisionSheet?.updatedAt])

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject: noteSubject, title: noteTitle, content: noteContent }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Failed to save note', 'err')
    setNoteTitle('')
    setNoteContent('')
    notify(data.message)
    await onRefresh()
  }

  const handleDeleteNote = async (id: string) => {
    await fetch(`/api/notes?id=${id}`, { method: 'DELETE' })
    notify('Note removed.')
    await onRefresh()
  }

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/flashcards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deckId: activeDeck?.id,
        subject: noteSubject,
        front: cardFront,
        back: cardBack,
      }),
    })
    const data = await res.json()
    if (!res.ok) return notify(data.error || 'Failed to add card', 'err')
    setCardFront('')
    setCardBack('')
    notify(data.message)
    await onRefresh()
  }

  const handleReviewCard = async (rating: 'again' | 'good' | 'easy') => {
    if (!activeDeck || activeDeck.cards.length === 0) return
    const current = activeDeck.cards[cardIndex % activeDeck.cards.length]
    const res = await fetch('/api/flashcards', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deckId: activeDeck.id, cardId: current.id, rating }),
    })
    const data = await res.json()
    if (res.ok) notify(data.message)
    setFlipped(false)
    setCardIndex(i => (i + 1) % activeDeck.cards.length)
    await onRefresh()
  }

  const handleRunAi = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!aiInput.trim()) {
      notify('Paste notes or enter a topic for the AI assistant.', 'err')
      return
    }
    setAiBusy(true)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: aiMode, subject: noteSubject, content: aiInput }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'AI request failed', 'err')
      setAiOutput(data.result)
      notify(data.provider === 'openai' ? 'OpenAI answer ready.' : 'Study assistant answer ready.')
    } catch {
      notify('Could not connect to the AI assistant.', 'err')
    } finally {
      setAiBusy(false)
    }
  }

  const handleSaveRevision = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/study-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save-revision',
          subject: revisionSubject,
          content: revisionContent,
        }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Could not save revision sheet.', 'err')
      notify(data.message)
      await onRefresh()
    } catch {
      notify('Could not save revision sheet.', 'err')
    }
  }

  const handleDeleteStudyTool = async (type: 'question' | 'revision' | 'doubt', id: string) => {
    try {
      const res = await fetch(`/api/study-tools?type=${type}&id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Could not remove item.', 'err')
      await onRefresh()
    } catch {
      notify('Could not remove item.', 'err')
    }
  }

  const handleAddDoubt = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/study-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add-doubt',
          subject: doubtSubject,
          topic: doubtTopic,
          question: doubtQuestion,
        }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Could not add doubt.', 'err')
      setDoubtTopic('')
      setDoubtQuestion('')
      notify(data.message)
      await onRefresh()
    } catch {
      notify('Could not add doubt.', 'err')
    }
  }

  const handleResolveDoubt = async (doubt: DoubtItem, resolved: boolean) => {
    try {
      const res = await fetch('/api/study-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'resolve-doubt', doubtId: doubt.id, resolved }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Could not update doubt.', 'err')
      await onRefresh()
    } catch {
      notify('Could not update doubt.', 'err')
    }
  }

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/study-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add-question',
          subject: questionSubject,
          topic: questionTopic,
          prompt: questionPrompt,
          options: questionOptions,
          correctIndex,
        }),
      })
      const data = await res.json()
      if (!res.ok) return notify(data.error || 'Could not add question.', 'err')
      setQuestionPrompt('')
      setQuestionOptions(['', '', '', ''])
      notify(data.message)
      await onRefresh()
    } catch {
      notify('Could not add question.', 'err')
    }
  }

  const handleStartMockTest = () => {
    const available = mockQuestions.filter(question => question.subject === testSubject)
    if (available.length === 0) {
      notify('Add questions to this subject before starting a mock test.', 'err')
      return
    }
    const shuffled = [...available].sort(() => Math.random() - 0.5)
    setActiveTestQuestions(shuffled.slice(0, Math.min(available.length, Math.max(1, testQuestionCount))))
    setTestAnswers({})
    testAnswersRef.current = {}
    setTestSecondsLeft(Math.max(1, Math.min(120, testDurationMinutes)) * 60)
    setTestSubmitting(false)
    setLatestTestResult(null)
    setTestRunning(true)
  }

  const handleSubmitMockTest = async () => {
    if (testSubmitting || activeTestQuestions.length === 0) return
    setTestSubmitting(true)
    setTestRunning(false)
    const elapsedSeconds = Math.max(
      0,
      Math.max(1, Math.min(120, testDurationMinutes)) * 60 - testSecondsLeft
    )
    try {
      const res = await fetch('/api/study-tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit-test',
          subject: testSubject,
          questionIds: activeTestQuestions.map(question => question.id),
          answers: testAnswersRef.current,
          durationSeconds: elapsedSeconds,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        notify(data.error || 'Could not submit mock test.', 'err')
        return
      }
      setLatestTestResult(data.attempt as MockTestAttempt)
      setActiveTestQuestions([])
      setTestAnswers({})
      testAnswersRef.current = {}
      notify(data.message)
      await onRefresh()
    } catch {
      notify('Could not submit mock test.', 'err')
    } finally {
      setTestSubmitting(false)
    }
  }

  useEffect(() => {
    if (!testRunning) return
    if (testSecondsLeft <= 0) {
      void handleSubmitMockTest()
      return
    }
    const timeout = window.setTimeout(() => setTestSecondsLeft(seconds => seconds - 1), 1000)
    return () => window.clearTimeout(timeout)
  }, [testRunning, testSecondsLeft])

  const cards = activeDeck?.cards || []
  const currentCard = cards.length > 0 ? cards[cardIndex % cards.length] : null
  const lastAttempt = latestTestResult || mockTestAttempts[0]
  const topicResults = new Map<string, { subject: string; topic: string; percentage: number }>()
  const topicResultAttempts = latestTestResult
    ? [latestTestResult, ...mockTestAttempts]
    : mockTestAttempts
  for (const attempt of topicResultAttempts) {
    for (const topicScore of attempt.topicScores) {
      const key = `${attempt.subject}:${topicScore.topic.toLocaleLowerCase()}`
      if (!topicResults.has(key)) {
        topicResults.set(key, {
          subject: attempt.subject,
          topic: topicScore.topic,
          percentage: topicScore.percentage,
        })
      }
    }
  }
  const weakTopics = [...topicResults.values()].filter(topic => topic.percentage < 70)

  return (
    <div className="ws-panel-grid">
      {/* Quick Notes per Subject */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <BookOpen size={16} className="text-indigo" /> Quick Notes (Supports **bold** & `code`)
          </h4>
        </div>
        <form className="ws-inline-form" onSubmit={handleAddNote}>
          <div className="st-form-row-2">
            <select value={noteSubject} onChange={e => setNoteSubject(e.target.value)}>
              {subjects.map(s => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Note title..."
              value={noteTitle}
              onChange={e => setNoteTitle(e.target.value)}
            />
          </div>
          <textarea
            rows={2}
            placeholder="Write quick notes using **bold** or `code`..."
            value={noteContent}
            onChange={e => setNoteContent(e.target.value)}
          />
          <button type="submit" className="st-btn-small-primary">
            <Plus size={14} /> Save Note
          </button>
        </form>

        <div className="ws-notes-list">
          {notes.map(n => (
            <div key={n.id} className="ws-note-item">
              <div className="ws-note-head">
                <span className="ws-pill">{n.subject}</span>
                <strong>{n.title}</strong>
                <div className="ws-note-actions">
                  <button
                    type="button"
                    className="ws-mini-btn"
                    onClick={() => setAiInput(n.content)}
                    title="Send to AI Assistant"
                  >
                    <Sparkles size={12} /> AI
                  </button>
                  <button
                    type="button"
                    className="ws-mini-btn danger"
                    onClick={() => handleDeleteNote(n.id)}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <div className="ws-note-body">{renderFormattedText(n.content)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Flashcards Deck & Review */}
      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <Layers size={16} className="text-emerald" /> Flashcards ({cards.length})
          </h4>
          {currentCard && (
            <span className="ws-pill">
              Card {(cardIndex % cards.length) + 1}/{cards.length} · Next: {currentCard.nextReviewAt}
            </span>
          )}
        </div>

        {currentCard ? (
          <div className="ws-flashcard-box" onClick={() => setFlipped(f => !f)}>
            <span className="ws-fc-side">{flipped ? 'ANSWER' : 'QUESTION (Click to flip)'}</span>
            <p>{flipped ? currentCard.back : currentCard.front}</p>
            <RotateCw size={14} className="ws-fc-flip-icon" />
          </div>
        ) : (
          <p className="ws-muted">No flashcards yet. Add one below!</p>
        )}

        {currentCard && (
          <div className="ws-fc-ratings">
            <button type="button" className="ws-rate-btn again" onClick={() => handleReviewCard('again')}>
              Again (1d)
            </button>
            <button type="button" className="ws-rate-btn good" onClick={() => handleReviewCard('good')}>
              Good (3d)
            </button>
            <button type="button" className="ws-rate-btn easy" onClick={() => handleReviewCard('easy')}>
              Easy (7d)
            </button>
          </div>
        )}

        <form className="ws-inline-form" onSubmit={handleAddCard}>
          <input
            type="text"
            placeholder="New card question (front)..."
            value={cardFront}
            onChange={e => setCardFront(e.target.value)}
          />
          <input
            type="text"
            placeholder="Answer (back)..."
            value={cardBack}
            onChange={e => setCardBack(e.target.value)}
          />
          <button type="submit" className="st-btn-outline">
            + Add Flashcard
          </button>
        </form>
      </div>

      {/* AI Study Assistant */}
      <div className="ws-card ws-span-2">
        <div className="ws-card-head">
          <h4>
            <BrainCircuit size={16} className="text-indigo" /> AI Study Assistant
          </h4>
          <div className="planner-filter-pills">
            {(['summarize', 'quiz', 'explain'] as const).map(m => (
              <button
                key={m}
                type="button"
                className={`filter-btn ${aiMode === m ? 'active' : ''}`}
                onClick={() => setAiMode(m)}
              >
                {m === 'summarize' ? 'Summarize Notes' : m === 'quiz' ? 'Create Quiz' : 'Explain Topic'}
              </button>
            ))}
          </div>
        </div>
        <form className="ws-ai-form" onSubmit={handleRunAi}>
          <textarea
            rows={3}
            placeholder="Paste lecture notes or enter a topic (e.g. BCNF decomposition or Dijkstra's algorithm)..."
            value={aiInput}
            onChange={e => setAiInput(e.target.value)}
          />
          <button type="submit" className="st-btn-primary" disabled={aiBusy}>
            <Sparkles size={15} /> {aiBusy ? 'Thinking...' : 'Run AI Assistant'}
          </button>
        </form>
        {aiOutput && (
          <pre className="ws-ai-output">{aiOutput}</pre>
        )}
      </div>

      <div className="ws-card ws-span-2">
        <div className="ws-card-head">
          <h4>
            <Timer size={16} className="text-indigo" /> Timed Mock Test
          </h4>
          <span className="ws-pill">{mockQuestions.length} bank questions</span>
        </div>
        {!testRunning && activeTestQuestions.length === 0 && (
          <div className="ws-row-inline">
            <label>
              Subject
              <select value={testSubject} onChange={e => setTestSubject(e.target.value)}>
                {subjects.map(subject => (
                  <option key={subject.id} value={subject.name}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Minutes
              <input
                type="number"
                min="1"
                max="120"
                value={testDurationMinutes}
                onChange={e => setTestDurationMinutes(Number(e.target.value))}
              />
            </label>
            <label>
              Questions
              <input
                type="number"
                min="1"
                max="50"
                value={testQuestionCount}
                onChange={e => setTestQuestionCount(Number(e.target.value))}
              />
            </label>
            <button
              type="button"
              className="st-btn-small-primary"
              onClick={handleStartMockTest}
              disabled={!mockQuestions.some(question => question.subject === testSubject)}
            >
              Start mock test
            </button>
          </div>
        )}
        {!testRunning && activeTestQuestions.length === 0 && mockQuestions.length === 0 && (
          <p className="ws-muted">Add multiple-choice questions below to build your first bank.</p>
        )}

        {activeTestQuestions.length > 0 && (
          <div className="ws-mock-test">
            <div className="ws-mock-test-timer">
              <strong>
                {String(Math.floor(testSecondsLeft / 60)).padStart(2, '0')}:
                {String(testSecondsLeft % 60).padStart(2, '0')}
              </strong>
              <span>{activeTestQuestions.length} questions · {testSubject}</span>
            </div>
            {activeTestQuestions.map((question, index) => (
              <div key={question.id} className="ws-mock-question">
                <strong>
                  {index + 1}. {question.prompt}
                </strong>
                <span className="ws-pill">{question.topic}</span>
                <div className="ws-mock-options">
                  {question.options.map((option, optionIndex) => (
                    <label key={`${question.id}-${optionIndex}`}>
                      <input
                        type="radio"
                        name={`answer-${question.id}`}
                        checked={testAnswers[question.id] === optionIndex}
                        onChange={() =>
                          setTestAnswers(current => ({ ...current, [question.id]: optionIndex }))
                        }
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button
              type="button"
              className="st-btn-primary"
              onClick={handleSubmitMockTest}
              disabled={testSubmitting}
            >
              {testSubmitting ? 'Saving score...' : 'Submit and see score'}
            </button>
          </div>
        )}

        {lastAttempt && !testRunning && activeTestQuestions.length === 0 && (
          <div className="ws-test-report">
            <div className="ws-test-score">
              <Trophy size={18} />
              <strong>{lastAttempt.scorePercent}%</strong>
              <span>
                {lastAttempt.correctAnswers}/{lastAttempt.questionCount} correct · {lastAttempt.subject}
              </span>
            </div>
            <div className="ws-list">
              {lastAttempt.topicScores.map(score => (
                <div key={score.topic} className="ws-list-row">
                  <div className="ws-list-main">
                    <strong>{score.topic}</strong>
                    <small>{score.correct}/{score.total} correct</small>
                  </div>
                  <span className={`ws-pill ${score.percentage < 70 ? 'ws-pill-weak' : ''}`}>
                    {score.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {weakTopics.length > 0 && (
          <div className="ws-weak-topic-list">
            <strong>
              <AlertTriangle size={14} /> Weak topics flagged · extra revision scheduled
            </strong>
            {weakTopics.map(topic => (
              <span key={`${topic.subject}-${topic.topic}`}>
                {topic.subject} · {topic.topic} · {topic.percentage}%
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <FileText size={16} className="text-indigo" /> Formula & Quick Revision Sheets
          </h4>
        </div>
        <form className="ws-inline-form" onSubmit={handleSaveRevision}>
          <select
            value={revisionSubject}
            onChange={e => setRevisionSubject(e.target.value)}
            aria-label="Revision sheet subject"
          >
            {subjects.map(subject => (
              <option key={subject.id} value={subject.name}>
                {subject.name}
              </option>
            ))}
          </select>
          <textarea
            rows={5}
            maxLength={6000}
            placeholder="Key formulas, definitions and last-minute reminders..."
            value={revisionContent}
            onChange={e => setRevisionContent(e.target.value)}
          />
          <div className="ws-row-inline">
            <button type="submit" className="st-btn-small-primary">
              Save revision sheet
            </button>
            {activeRevisionSheet && (
              <button
                type="button"
                className="ws-mini-btn danger"
                onClick={() => handleDeleteStudyTool('revision', activeRevisionSheet.id)}
              >
                <Trash2 size={12} /> Delete
              </button>
            )}
          </div>
          <small className="ws-muted">
            One concise sheet per subject · {revisionContent.length}/6000 characters
          </small>
        </form>
      </div>

      <div className="ws-card">
        <div className="ws-card-head">
          <h4>
            <CircleHelp size={16} className="text-indigo" /> Doubt List
          </h4>
          <span className="ws-pill">{doubts.filter(doubt => !doubt.resolved).length} open</span>
        </div>
        <form className="ws-inline-form" onSubmit={handleAddDoubt}>
          <div className="st-form-row-2">
            <select value={doubtSubject} onChange={e => setDoubtSubject(e.target.value)}>
              {subjects.map(subject => (
                <option key={subject.id} value={subject.name}>
                  {subject.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              maxLength={120}
              placeholder="Topic (optional)"
              value={doubtTopic}
              onChange={e => setDoubtTopic(e.target.value)}
            />
          </div>
          <textarea
            rows={2}
            maxLength={500}
            placeholder="Question to ask your teacher or study partner..."
            value={doubtQuestion}
            onChange={e => setDoubtQuestion(e.target.value)}
            required
          />
          <button type="submit" className="st-btn-small-primary">
            <Plus size={14} /> Add doubt
          </button>
        </form>
        <div className="ws-list">
          {doubts.map(doubt => (
            <div key={doubt.id} className={`ws-list-row ${doubt.resolved ? 'is-done' : ''}`}>
              <label className="ws-doubt-check">
                <input
                  type="checkbox"
                  checked={doubt.resolved}
                  onChange={e => handleResolveDoubt(doubt, e.target.checked)}
                />
                {doubt.resolved && <Check size={13} />}
              </label>
              <div className="ws-list-main">
                <strong>{doubt.question}</strong>
                <small>{doubt.subject} · {doubt.topic}</small>
              </div>
              <button
                type="button"
                className="ws-mini-btn danger"
                onClick={() => handleDeleteStudyTool('doubt', doubt.id)}
                aria-label="Delete doubt"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="ws-card ws-span-2">
        <div className="ws-card-head">
          <h4>
            <BrainCircuit size={16} className="text-indigo" /> Build a Mock Question Bank
          </h4>
        </div>
        <form className="ws-inline-form" onSubmit={handleAddQuestion}>
          <div className="st-form-row-2">
            <select value={questionSubject} onChange={e => setQuestionSubject(e.target.value)}>
              {subjects.map(subject => (
                <option key={subject.id} value={subject.name}>
                  {subject.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              maxLength={120}
              placeholder="Topic"
              value={questionTopic}
              onChange={e => setQuestionTopic(e.target.value)}
              required
            />
          </div>
          <textarea
            rows={2}
            maxLength={500}
            placeholder="Question"
            value={questionPrompt}
            onChange={e => setQuestionPrompt(e.target.value)}
            required
          />
          <div className="ws-mock-options">
            {questionOptions.map((option, index) => (
              <label key={index} className="ws-mock-option-entry">
                <input
                  type="radio"
                  name="correct-option"
                  checked={correctIndex === index}
                  onChange={() => setCorrectIndex(index)}
                  aria-label={`Mark option ${index + 1} correct`}
                />
                <input
                  type="text"
                  maxLength={200}
                  placeholder={`Option ${index + 1}${correctIndex === index ? ' · correct answer' : ''}`}
                  value={option}
                  onChange={e =>
                    setQuestionOptions(current =>
                      current.map((value, valueIndex) =>
                        valueIndex === index ? e.target.value : value
                      )
                    )
                  }
                  required
                />
              </label>
            ))}
          </div>
          <button type="submit" className="st-btn-small-primary">
            <Plus size={14} /> Add to question bank
          </button>
        </form>
        <div className="ws-list">
          {mockQuestions
            .filter(question => question.subject === questionSubject)
            .map(question => (
              <div key={question.id} className="ws-list-row">
                <div className="ws-list-main">
                  <strong>{question.prompt}</strong>
                  <small>{question.topic} · {question.options.length} options</small>
                </div>
                <button
                  type="button"
                  className="ws-mini-btn danger"
                  onClick={() => handleDeleteStudyTool('question', question.id)}
                  aria-label="Delete mock question"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
