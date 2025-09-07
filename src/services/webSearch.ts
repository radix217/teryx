import { tavily } from '@tavily/core';

export type WebSearchResultItem = {
  title: string;
  url: string;
  content: string;
};

export type WebSearchResponse = {
  answer: string;
  results: WebSearchResultItem[];
};

export type ExtractResultItem = {
  url: string;
  raw_content: string;
};

export type ExtractResponse = {
  results: ExtractResultItem[];
};

function requireEnv(key: string) {
  const value = process.env[key];
  if (!value) throw new Error(`${key} is not set in environment variables`);
  return value;
}

function getTavilyClient() {
  const apiKey = requireEnv('TAVILY_API_KEY');
  return tavily({ apiKey });
}

export async function search(query: string, maxResults: number, includeAnswer: boolean = false): Promise<WebSearchResponse> {
  const client = getTavilyClient();
  try {
    const result = await client.search(query, {
      max_results: maxResults,
      includeAnswer: includeAnswer
    });
    console.log('webSearch.search result', result);
    if ((result as any)?.error) {
      const message = typeof (result as any).error === 'string' ? (result as any).error : JSON.stringify((result as any).error);
      throw new Error(`Web search failed: ${message}`);
    }
    const answer = (result as any)?.answer ?? '';
    const mappedResults: WebSearchResultItem[] = ((result as any)?.results ?? []).map((r: any) => ({
      title: r?.title ?? '',
      url: r?.url ?? '',
      content: r?.content ?? '',
    }));
    return { answer, results: mappedResults };
  } catch (err: any) {
    throw new Error(`Web search failed: ${err?.message ?? String(err)}`);
  }
}

export async function extract(url: string): Promise<ExtractResponse> {
  const client = getTavilyClient();
  try {
    const response = await client.extract([url]);
    if ((response as any)?.error) {
      const message = typeof (response as any).error === 'string' ? (response as any).error : JSON.stringify((response as any).error);
      throw new Error(`Web extract failed: ${message}`);
    }
    const items: ExtractResultItem[] = ((response as any)?.results ?? []).map((r: any) => ({
      url: r?.url ?? '',
      raw_content: r?.raw_content ?? '',
    }));
    return { results: items };
  } catch (err: any) {
    throw new Error(`Web extract failed: ${err?.message ?? String(err)}`);
  }
}