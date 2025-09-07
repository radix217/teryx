import { streamText, type UIMessage, convertToModelMessages, stepCountIs } from 'ai';
import { createNotepadTool, createPlanTool, createReadDocsFromUrl, createSearchDocsOnWebTool } from './tools';
import { SYSTEM_PROMPT } from './systemPrompt';
import { getChatModel } from '../ai/providerClient';
import { chatModelName, maxToolSteps } from '@/config/chat';
import { getOrInitRunState, saveRunState } from '@/services/db/chatRepository';

export async function runChat(messages: UIMessage[], chatId: string, clientId: string) {
  const model = getChatModel(chatModelName);

  const runState = await getOrInitRunState(chatId, clientId);
  const persist = async () => {
    await saveRunState(chatId, runState, clientId);
  };

  const searchDocs = createSearchDocsOnWebTool();
  const readUrl = createReadDocsFromUrl();
  const plan = createPlanTool(runState, persist);
  const notepad = createNotepadTool(runState, persist);

  const result = await streamText({
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      ...convertToModelMessages(messages)
    ],
    tools: { searchDocs, readUrl, plan, notepad },
    toolChoice: 'auto',
    stopWhen: stepCountIs(maxToolSteps)
  });

  return result;
}
