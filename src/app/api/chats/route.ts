import { NextResponse } from 'next/server'
import { createChat as dbCreateChat, getChats } from '@/services/db/chatRepository'
import { cookies } from 'next/headers'
import { generateId } from 'ai'

export const runtime = 'nodejs'

export async function GET() {
  const jar = await cookies()
  let clientId = jar.get('clientId')?.value
  const clientIdFinal = clientId ?? generateId()
  const rows = await getChats(clientIdFinal)
  const res = NextResponse.json(rows)
  if (!clientId) {
    res.cookies.set('clientId', clientIdFinal, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 180 })
  }
  return res
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as { id?: string; title?: string | null }
  const jar = await cookies()
  let clientId = jar.get('clientId')?.value
  const clientIdFinal = clientId ?? generateId()
  const row = await dbCreateChat({ id: body.id, title: body.title ?? null, clientId: clientIdFinal })
  const res = NextResponse.json(row, { status: 201 })
  if (!clientId) {
    res.cookies.set('clientId', clientIdFinal, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 180 })
  }
  return res
}

