import { type UIMessage, generateId } from 'ai';
import { runChat } from '@/services/chat/agent';
import { ensureChatExists, replaceMessages, updateChatTitle } from '@/services/db/chatRepository';
import { cookies } from 'next/headers';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: Request) {
  const { messages, chatId } = (await request.json()) as { messages: UIMessage[]; chatId?: string };
  const id = chatId && typeof chatId === 'string' && chatId.trim().length > 0 ? chatId : generateId();
  const jar = await cookies();
  let clientId = jar.get('clientId')?.value;
  if (!clientId) {
    clientId = generateId();
    jar.set('clientId', clientId, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 180 });
  }
  const result = await runChat(messages, id, clientId);
  return result.toUIMessageStreamResponse({
    sendReasoning: true,
    originalMessages: messages ?? [],
    onFinish: async ({ messages }) => {
      try {
        await ensureChatExists(id, clientId);
        await replaceMessages(
          id,
          messages.map((m) => ({ id: m.id, role: m.role as any, contentParts: (m as any).parts })),
          clientId
        );
        const firstUser = messages.find((m) => m.role === 'user');
        const firstText = firstUser ? ((firstUser as any).parts as any[])?.find((p) => p?.type === 'text')?.text?.trim() : undefined;
        if (firstText) await updateChatTitle(id, firstText.slice(0, 60), clientId);
      } catch (err) {
        console.error('persist messages failed', err);
      }
    }
  });
}

