import { NextRequest, NextResponse } from 'next/server'
import { readDb, writeDb } from '@/lib/server-db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { friendId } = body as { friendId?: string }
    const db = readDb()

    const idx = db.friends.findIndex(f => f.id === friendId)
    if (idx === -1) {
      return NextResponse.json({ error: 'Friend not found.' }, { status: 404 })
    }

    db.friends[idx] = {
      ...db.friends[idx],
      nudged: true,
    }
    writeDb(db)

    return NextResponse.json({
      friend: db.friends[idx],
      message: `Sent a study wave 👋 to ${db.friends[idx].name}!`,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to send wave.' }, { status: 400 })
  }
}
