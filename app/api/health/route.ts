import { NextResponse } from 'next/server'
import { readDb } from '@/lib/server-db'

export async function GET() {
  const db = readDb()
  return NextResponse.json({
    status: 'ok',
    backend: 'Study Flow JSON store',
    aiConfigured: Boolean(process.env.OPENAI_API_KEY),
    users: db.users.length,
    workspaces: Object.keys(db.workspaces).length,
  })
}
