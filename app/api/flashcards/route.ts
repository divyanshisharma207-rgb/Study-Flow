import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getWorkspaceForToken, writeDb } from '@/lib/server-db'

function addDaysIso(baseIso: string, days: number): string {
  const d = new Date(baseIso)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { deckId, front, back, subject } = body as {
      deckId?: string
      front?: string
      back?: string
      subject?: string
    }
    if (!front?.trim() || !back?.trim()) {
      return NextResponse.json({ error: 'Both question (front) and answer (back) are required.' }, { status: 400 })
    }

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)

    let deck = workspace.decks.find(d => d.id === deckId) || workspace.decks[0]
    if (!deck) {
      deck = {
        id: `deck-${Date.now()}`,
        subject: subject || 'General',
        title: `${subject || 'Study'} Deck`,
        cards: [],
      }
      workspace.decks.push(deck)
    }

    const card = {
      id: `card-${Date.now()}`,
      front: front.trim(),
      back: back.trim(),
      difficulty: 'new' as const,
      nextReviewAt: '2026-11-28',
    }
    deck.cards.push(card)
    writeDb(db)
    return NextResponse.json({ card, message: 'Flashcard added to deck!' }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create flashcard.' }, { status: 400 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { deckId, cardId, rating } = body as {
      deckId: string
      cardId: string
      rating: 'again' | 'good' | 'easy'
    }

    const token = (await cookies()).get('studytrack_session')?.value
    const { db, workspace } = getWorkspaceForToken(token)
    const deck = workspace.decks.find(d => d.id === deckId)
    if (!deck) return NextResponse.json({ error: 'Deck not found.' }, { status: 404 })
    const card = deck.cards.find(c => c.id === cardId)
    if (!card) return NextResponse.json({ error: 'Card not found.' }, { status: 404 })

    const todayIso = '2026-11-28'
    if (rating === 'again') {
      card.difficulty = 'learning'
      card.nextReviewAt = addDaysIso(todayIso, 1)
    } else if (rating === 'good') {
      card.difficulty = 'learning'
      card.nextReviewAt = addDaysIso(todayIso, 3)
    } else {
      card.difficulty = 'mastered'
      card.nextReviewAt = addDaysIso(todayIso, 7)
    }

    writeDb(db)
    return NextResponse.json({
      card,
      message: `Scheduled next review for ${card.nextReviewAt} (${rating.toUpperCase()}).`,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to review card.' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const deckId = req.nextUrl.searchParams.get('deckId')
  const cardId = req.nextUrl.searchParams.get('cardId')
  const token = (await cookies()).get('studytrack_session')?.value
  const { db, workspace } = getWorkspaceForToken(token)
  const deck = workspace.decks.find(d => d.id === deckId)
  if (deck && cardId) {
    deck.cards = deck.cards.filter(c => c.id !== cardId)
  }
  writeDb(db)
  return NextResponse.json({ message: 'Flashcard removed.' })
}
