import crypto from 'crypto'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getUserFromToken, hashPassword, readDb, verifyPassword, writeDb } from '@/lib/server-db'

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get('studytrack_session')?.value
  return NextResponse.json({ user: getUserFromToken(token) })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, name, email, password } = body as {
      action: 'signup' | 'login' | 'logout'
      name?: string
      email?: string
      password?: string
    }

    const db = readDb()
    const cookieStore = await cookies()

    if (action === 'logout') {
      const token = cookieStore.get('studytrack_session')?.value
      if (token && db.authSessions[token]) {
        delete db.authSessions[token]
        writeDb(db)
      }
      const res = NextResponse.json({ user: null, message: 'Signed out' })
      res.cookies.delete('studytrack_session')
      return res
    }

    const cleanEmail = (email || '').trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (!password || password.length < 4) {
      return NextResponse.json({ error: 'Password must be at least 4 characters.' }, { status: 400 })
    }

    if (action === 'signup') {
      const cleanName = (name || '').trim()
      if (!cleanName) {
        return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 })
      }
      const exists = db.users.find(u => u.email === cleanEmail)
      if (exists) {
        return NextResponse.json({ error: 'An account with this email already exists. Try logging in.' }, { status: 409 })
      }

      const newUser = {
        id: `usr-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        plan: 'free' as const,
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword(password),
      }
      db.users.push(newUser)

      const token = crypto.randomBytes(24).toString('hex')
      db.authSessions[token] = newUser.id
      writeDb(db)

      const { passwordHash: _ignored, ...safeUser } = newUser
      const res = NextResponse.json({ user: safeUser, message: `Welcome to Study Flow, ${safeUser.name}!` }, { status: 201 })
      res.cookies.set('studytrack_session', token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      })
      return res
    }

    if (action === 'login') {
      const found = db.users.find(u => u.email === cleanEmail)
      if (!found || !verifyPassword(password, found.passwordHash)) {
        return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 })
      }

      const token = crypto.randomBytes(24).toString('hex')
      db.authSessions[token] = found.id
      writeDb(db)

      const { passwordHash: _ignored, ...safeUser } = found
      const res = NextResponse.json({ user: safeUser, message: `Welcome back, ${safeUser.name}!` })
      res.cookies.set('studytrack_session', token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
      })
      return res
    }

    return NextResponse.json({ error: 'Unsupported auth action.' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 })
  }
}
