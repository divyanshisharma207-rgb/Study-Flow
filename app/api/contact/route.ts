import { NextRequest, NextResponse } from 'next/server'
import { readDb, writeDb } from '@/lib/server-db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, topic, message } = body as {
      name?: string
      email?: string
      topic?: string
      message?: string
    }

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: 'Please fill out your name, email, and message.' },
        { status: 400 }
      )
    }

    const db = readDb()
    const entry = {
      id: `msg-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      topic: (topic || 'General Help').trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    }
    db.supportMessages.push(entry)
    writeDb(db)

    return NextResponse.json(
      {
        entry,
        message: 'Message received! Our student support team will reply within 24 hours.',
      },
      { status: 201 }
    )
  } catch {
    return NextResponse.json({ error: 'Failed to submit message.' }, { status: 400 })
  }
}
