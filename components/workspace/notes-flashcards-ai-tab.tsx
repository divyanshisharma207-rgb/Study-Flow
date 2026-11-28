'use client'

import React, { useState } from 'react'
import { BookOpen, BrainCircuit, Layers, Plus, RotateCw, Sparkles, Trash2 } from 'lucide-react'
import type { FlashcardDeck, NoteItem, SubjectItem } from '@/lib/types'

interface Props {
  subjects: SubjectItem[]
  notes: NoteItem[]
  decks: FlashcardDeck[]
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

export function NotesFlashcardsAiTab({ subjects, notes, decks, onRefresh, notify }: Props) {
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
    } finally {
      setAiBusy(false)
    }
  }

  const cards = activeDeck?.cards || []
  const currentCard = cards.length > 0 ? cards[cardIndex % cards.length] : null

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
    </div>
  )
}
