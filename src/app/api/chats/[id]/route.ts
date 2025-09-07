import { NextResponse } from 'next/server'
import { deleteChat, getChat, updateChatTitle } from '@/services/db/chatRepository'
import { cookies } from 'next/headers'

export const runtime = 'nodejs'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const jar = await cookies()
  const clientId = jar.get('clientId')?.value ?? ''
  const row = await getChat(id, clientId)
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(row)
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const jar = await cookies()
  const clientId = jar.get('clientId')?.value ?? ''
  await deleteChat(id, clientId)
  return new NextResponse(null, { status: 204 })
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await request.json().catch(() => ({})) as { title?: string | null }
  const jar = await cookies()
  const clientId = jar.get('clientId')?.value ?? ''
  const row = await updateChatTitle(id, body.title ?? null, clientId)
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(row)
}

