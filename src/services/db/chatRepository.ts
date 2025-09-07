import { generateId } from 'ai'
import db, { dbReady } from './dbClient'
import type { RunState } from '@/services/chat/types'

export type ChatRow = {
  id: string
  title: string | null
  createdAt: string
}

export type MessageRow = {
  id: string
  chatId: string
  role: 'user' | 'assistant' | 'system' | 'tool'
  contentParts: unknown
  createdAt: string
}

export async function createChat(input: { id?: string; title?: string | null; clientId: string }): Promise<ChatRow> {
  await dbReady
  const id = input.id ?? generateId()
  const title = input.title ?? null
  await db.execute({
    sql: `INSERT INTO chats (id, title, client_id) VALUES (:id, :title, :clientId)`,
    args: { id, title, clientId: input.clientId },
  })
  const row = await db.execute({
    sql: `SELECT id, title, created_at AS createdAt FROM chats WHERE id = :id AND client_id = :clientId`,
    args: { id, clientId: input.clientId },
  })
  const r = row.rows[0] as unknown as ChatRow
  return r
}

export async function getChats(clientId: string): Promise<ChatRow[]> {
  await dbReady
  const res = await db.execute({
    sql: `SELECT id, title, created_at AS createdAt FROM chats WHERE client_id = :clientId ORDER BY created_at DESC`,
    args: { clientId },
  })
  return res.rows as unknown as ChatRow[]
}

export async function addMessage(input: {
  id?: string
  chatId: string
  role: 'user' | 'assistant' | 'system' | 'tool'
  contentParts: unknown
}): Promise<MessageRow> {
  await dbReady
  const alreadyPrefixed = input.id && input.id.startsWith(`${input.chatId}:`)
  const id = input.id ? (alreadyPrefixed ? input.id : `${input.chatId}:${input.id}`) : `${input.chatId}:${generateId()}`
  await db.execute({
    sql: `INSERT INTO messages (id, chat_id, role, content) VALUES (:id, :chatId, :role, :content)`,
    args: {
      id,
      chatId: input.chatId,
      role: input.role,
      content: JSON.stringify(input.contentParts),
    },
  })
  const res = await db.execute({
    sql: `SELECT id, chat_id AS chatId, role, content, created_at AS createdAt FROM messages WHERE id = :id`,
    args: { id },
  })
  const row = res.rows[0]
  return {
    id: row.id as string,
    chatId: row.chatId as string,
    role: row.role as MessageRow['role'],
    contentParts: JSON.parse(row.content as string),
    createdAt: row.createdAt as string,
  }
}

export async function getMessages(chatId: string, clientId: string): Promise<MessageRow[]> {
  await dbReady
  const res = await db.execute({
    sql: `SELECT m.id AS id, m.chat_id AS chatId, m.role AS role, m.content AS content, m.created_at AS createdAt
          FROM messages m
          JOIN chats c ON c.id = m.chat_id
          WHERE m.chat_id = :chatId AND c.client_id = :clientId
          ORDER BY m.created_at ASC`,
    args: { chatId, clientId },
  })
  return res.rows.map((r) => ({
    id: r.id as string,
    chatId: r.chatId as string,
    role: r.role as MessageRow['role'],
    contentParts: JSON.parse(r.content as string),
    createdAt: r.createdAt as string,
  }))
}

export async function getChat(chatId: string, clientId: string): Promise<ChatRow | null> {
  await dbReady
  const res = await db.execute({
    sql: `SELECT id, title, created_at AS createdAt FROM chats WHERE id = :id AND client_id = :clientId`,
    args: { id: chatId, clientId },
  })
  if (res.rows.length === 0) return null
  return res.rows[0] as unknown as ChatRow
}

export async function deleteChat(chatId: string, clientId: string): Promise<void> {
  await dbReady
  await db.execute({ sql: `DELETE FROM chats WHERE id = :id AND client_id = :clientId`, args: { id: chatId, clientId } })
}

export async function updateChatTitle(chatId: string, title: string | null, clientId: string): Promise<ChatRow | null> {
  await dbReady
  await db.execute({ sql: `UPDATE chats SET title = :title WHERE id = :id AND client_id = :clientId`, args: { id: chatId, title, clientId } })
  const res = await db.execute({
    sql: `SELECT id, title, created_at AS createdAt FROM chats WHERE id = :id AND client_id = :clientId`,
    args: { id: chatId, clientId },
  })
  if (res.rows.length === 0) return null
  return res.rows[0] as unknown as ChatRow
}

export async function replaceMessages(chatId: string, items: Array<{
  id?: string
  role: MessageRow['role']
  contentParts: unknown
  createdAt?: string
}>, clientId: string): Promise<MessageRow[]> {
  await dbReady
  const owner = await db.execute({ sql: `SELECT 1 FROM chats WHERE id = :id AND client_id = :clientId`, args: { id: chatId, clientId } })
  if (owner.rows.length === 0) return []
  await db.execute({ sql: `DELETE FROM messages WHERE chat_id = :chatId`, args: { chatId } })
  const out: MessageRow[] = []
  for (const item of items) {
    const created = await addMessage({ id: item.id, chatId, role: item.role, contentParts: item.contentParts })
    out.push(created)
  }
  return out
}

function defaultRunState(): RunState {
  return { todos: [], notes: '', nextId: 1 }
}

export async function ensureChatExists(chatId: string, clientId: string) {
  await dbReady
  const row = await db.execute({ sql: `SELECT id FROM chats WHERE id = :id AND client_id = :clientId`, args: { id: chatId, clientId } })
  if (row.rows.length === 0) {
    await db.execute({ sql: `INSERT INTO chats (id, client_id) VALUES (:id, :clientId)`, args: { id: chatId, clientId } })
  }
}

export async function getOrInitRunState(chatId: string, clientId: string): Promise<RunState> {
  await ensureChatExists(chatId, clientId)
  const res = await db.execute({ sql: `SELECT cs.state_json AS state_json FROM chat_state cs JOIN chats c ON c.id = cs.chat_id WHERE cs.chat_id = :chatId AND c.client_id = :clientId`, args: { chatId, clientId } })
  if (res.rows.length > 0) return JSON.parse(String(res.rows[0].state_json)) as RunState
  const state = defaultRunState()
  await db.execute({ sql: `INSERT INTO chat_state (chat_id, state_json) VALUES (:chatId, :stateJson)`, args: { chatId, stateJson: JSON.stringify(state) } })
  return state
}

export async function saveRunState(chatId: string, state: RunState, clientId: string) {
  await ensureChatExists(chatId, clientId)
  await db.execute({
    sql: `INSERT INTO chat_state (chat_id, state_json) VALUES (:chatId, :stateJson)
          ON CONFLICT(chat_id) DO UPDATE SET state_json = excluded.state_json`,
    args: { chatId, stateJson: JSON.stringify(state) }
  })
}
