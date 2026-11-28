import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { buildDashboardPayload, resetDb } from '@/lib/server-db'

export async function GET(req: NextRequest) {
  const weekOffsetParam = req.nextUrl.searchParams.get('weekOffset')
  const weekOffset = Number.isFinite(Number(weekOffsetParam)) ? Number(weekOffsetParam) : 0
  const cookieStore = await cookies()
  const token = cookieStore.get('studytrack_session')?.value

  const payload = buildDashboardPayload(token, weekOffset)
  return NextResponse.json(payload)
}

export async function DELETE(req: NextRequest) {
  const weekOffsetParam = req.nextUrl.searchParams.get('weekOffset')
  const weekOffset = Number.isFinite(Number(weekOffsetParam)) ? Number(weekOffsetParam) : 0
  resetDb()
  const cookieStore = await cookies()
  const token = cookieStore.get('studytrack_session')?.value

  return NextResponse.json(buildDashboardPayload(token, weekOffset))
}
