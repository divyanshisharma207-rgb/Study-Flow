import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { readDb, writeDb } from '@/lib/server-db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { plan } = body as { plan?: 'free' | 'semester-pass-trial' }
    if (plan !== 'free' && plan !== 'semester-pass-trial') {
      return NextResponse.json({ error: 'Invalid plan selected.' }, { status: 400 })
    }

    const cookieStore = await cookies()
    const token = cookieStore.get('studytrack_session')?.value
    const db = readDb()

    if (!token || !db.authSessions[token]) {
      return NextResponse.json(
        { requiresAuth: true, message: 'Create a free account or log in to activate this plan.' },
        { status: 401 }
      )
    }

    const userId = db.authSessions[token]
    const userIdx = db.users.findIndex(u => u.id === userId)
    if (userIdx === -1) {
      return NextResponse.json({ requiresAuth: true }, { status: 401 })
    }

    db.users[userIdx].plan = plan
    writeDb(db)

    const { passwordHash: _ignored, ...safeUser } = db.users[userIdx]
    return NextResponse.json({
      user: safeUser,
      message:
        plan === 'semester-pass-trial'
          ? '14-Day Semester Pass free trial activated!'
          : 'Free Forever plan active on your account.',
    })
  } catch {
    return NextResponse.json({ error: 'Failed to update plan.' }, { status: 400 })
  }
}
