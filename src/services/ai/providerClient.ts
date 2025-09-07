import { createOpenRouter } from '@openrouter/ai-sdk-provider';

export function getOpenRouter(apiKey?: string) {
  return createOpenRouter({ apiKey: apiKey ?? process.env.OPENROUTER_KEY });
}

export function getChatModel(modelName: string) {
  const provider = getOpenRouter();
  return provider.chat(modelName, { reasoning: { effort: 'medium' }});
}

