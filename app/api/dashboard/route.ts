import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { buildDashboardPayload, resetWorkspace } from '@/lib/server-db'

export async function GET(req: NextRequest) {
  const weekOffsetParam = req.nextUrl.searchParams.get('weekOffset')
  const weekOffset = Number.isFinite(Number(weekOffsetParam)) ? Number(weekOffsetParam) : 0
  const cookieStore = await cookies()
  const token = cookieStore.get('studytrack_session')?.value

  return NextResponse.json(buildDashboardPayload(token, weekOffset))
}

export async function DELETE(req: NextRequest) {
  const weekOffsetParam = req.nextUrl.searchParams.get('weekOffset')
  const weekOffset = Number.isFinite(Number(weekOffsetParam)) ? Number(weekOffsetParam) : 0
  const cookieStore = await cookies()
  const token = cookieStore.get('studytrack_session')?.value

  resetWorkspace(token)
  return NextResponse.json(buildDashboardPayload(token, weekOffset))
}
