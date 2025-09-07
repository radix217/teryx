import { NextResponse } from 'next/server'
import { getMessages, replaceMessages } from '@/services/db/chatRepository'
import { cookies } from 'next/headers'

export const runtime = 'nodejs'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const jar = await cookies()
  const clientId = jar.get('clientId')?.value ?? ''
  const items = await getMessages(id, clientId)
  const out = items.map(m => ({ id: m.id, role: m.role, parts: m.contentParts }))
  return NextResponse.json(out)
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await request.json().catch(() => ([])) as Array<{ id?: string; role: string; parts: unknown }>
  const items = body.map(m => ({ id: m.id, role: m.role as any, contentParts: m.parts }))
  const jar = await cookies()
  const clientId = jar.get('clientId')?.value ?? ''
  const saved = await replaceMessages(id, items, clientId)
  const out = saved.map(m => ({ id: m.id, role: m.role, parts: m.contentParts }))
  return NextResponse.json(out)
}

