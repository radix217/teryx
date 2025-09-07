import { tool } from 'ai';
import { z } from 'zod';
import type { RunState } from './types';
import { extract, search, WebSearchResponse, ExtractResponse } from '../webSearch';

export const createSearchDocsOnWebTool = () => tool({
  description: 'Use this tool to find list of URLs relevant to your query, using semantic search. You can also get a summarized answer if required.',
  inputSchema: z.object({
    query: z.string().describe('Search query'),
    maxResults: z.number().min(1).max(10).optional().default(5)
      .describe('Maximum number of results to return (1-10)'),
    includeAnswer: z.boolean().optional().default(false)
      .describe('Whether to include an extracted answer in addition to results')
  }),
  execute: async ({ query, maxResults = 5, includeAnswer = false }) => {
    try {
      const response : WebSearchResponse = await search(query, maxResults, includeAnswer);
      const lines: string[] = [];
      lines.push(`Query: ${query}`);
      if (includeAnswer && response.answer) lines.push(`Answer:\n${response.answer}`);
      const sourceBlocks = response.results.map((r, idx) => `- [${idx + 1}] ${r.title} (${r.url})\n${r.content}`);
      if (sourceBlocks.length) lines.push(`found urls:\n${sourceBlocks.join('\n\n')}`);
      const text = lines.join('\n\n');
      return { ...response, text };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return `search failed: ${msg}`;
    }
  },
});

export const createReadDocsFromUrl = () => tool({
  description: 'Use this tool if you already have a URL from which you want to read content.',
  inputSchema: z.object({
    url: z.string().url().describe('The URL to extract content from'),
  }),
  execute: async ({ url }) => {
    try {
      const response: ExtractResponse = await extract(url);
      const lines: string[] = [];
      lines.push(`URL: ${url}`);
      const blocks = response.results.map((r, idx) => `- [${idx + 1}] ${r.url}\n${r.raw_content}`);
      if (blocks.length) lines.push(`content:\n${blocks.join('\n\n')}`);
      const text = lines.join('\n\n');
      return { ...response, text };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return `read failed: ${msg}`;
    }
  },
});

export const createPlanTool = (runState: RunState, persist: () => Promise<void> = async () => {}) => tool({
  description: 'Use this to create list of task you want to accomplish in given request, if the request is complex and multi-step.',
  inputSchema: z.object({
    action: z.enum(['set', 'add', 'list', 'complete', 'remove', 'clear']),
    items: z.array(z.string()).optional(),
    text: z.string().optional(),
    id: z.number().optional()
  }),
  execute: async ({ action, items, text, id }) => {
    try {
      switch (action) {
        case 'set': {
          const list = (items ?? []).map((t) => ({
            id: runState.nextId++,
            text: t,
            done: false,
          }));
          runState.todos = list;
          break;
        }
        case 'add': {
          if (!text || !text.trim()) throw new Error('Provide text for action=add');
          runState.todos.push({ id: runState.nextId++, text: text.trim(), done: false });
          break;
        }
        case 'list': {
          break;
        }
        case 'complete': {
          if (typeof id !== 'number') throw new Error('Provide id for action=complete');
          const todo = runState.todos.find((t) => t.id === id);
          if (!todo) throw new Error(`No todo with id=${id}`);
          todo.done = true;
          break;
        }
        case 'remove': {
          if (typeof id !== 'number') throw new Error('Provide id for action=remove');
          const before = runState.todos.length;
          runState.todos = runState.todos.filter((t) => t.id !== id);
          if (runState.todos.length === before) throw new Error(`No todo with id=${id}`);
          break;
        }
        case 'clear': {
          runState.todos = [];
          break;
        }
      }
      await persist();
      return { message: 'OK', todos: runState.todos };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return `plan failed: ${msg}`;
    }
  }
});

export const createNotepadTool = (runState: RunState, persist: () => Promise<void> = async () => {}) => tool({
  description: 'If you want to jot down your thoughts or anything that will help you function better.',
  inputSchema: z.object({
    action: z.enum(['write', 'append', 'read', 'clear']),
    text: z.string().optional()
  }),
  execute: async ({ action, text }) => {
    try {
      switch (action) {
        case 'write': {
          runState.notes = (text ?? '').toString();
          break;
        }
        case 'append': {
          runState.notes += (text ?? '').toString();
          break;
        }
        case 'read': {
          break;
        }
        case 'clear': {
          runState.notes = '';
          break;
        }
      }
      await persist();
      return { message: 'OK', notes: runState.notes };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return `notepad failed: ${msg}`;
    }
  }
});
