# Teryx

Minimal Next.js chat app with tool-using AI via OpenRouter and a libSQL/SQLite-backed store.

## Installation & Setup

### 1. Requirements
- Node 18+
- pnpm

### 2. Install pnpm (if not already installed)
```bash
npm install -g pnpm
```

Or using corepack (recommended):
```bash
corepack enable
corepack prepare pnpm@latest --activate
```

### 3. Install dependencies
```bash
pnpm install
```

### 4. Database setup
By default the app uses a local SQLite file at `database.sqlite`. Create it if it doesn't exist:

```bash
touch database.sqlite
```

Tables are auto-created on startup by `src/services/db/dbClient.ts`.

For remote libSQL (e.g., Turso), set `LIBSQL_URL` and `LIBSQL_AUTH_TOKEN` in your environment.

### 5. Environment variables
Create `.env.local` in the project root:
```bash
# Required for model access via OpenRouter
OPENROUTER_KEY=your_openrouter_api_key

# Required for web search functionality
TAVILY_API_KEY=your_tavily_api_key

# Optional: use remote libSQL; omit both to use local SQLite file
# LIBSQL_URL=libsql://<host>
# LIBSQL_AUTH_TOKEN=...
```

### 6. Start the app
```bash
pnpm dev
```

Open http://localhost:3000

## Available Scripts
- `pnpm dev` - Next dev server with Turbopack
- `pnpm build` - Next build with Turbopack  
- `pnpm start` - Start production server
- `pnpm lint` - Run eslint

## Example Usage

1) Start the app:
```bash
pnpm dev
```

2) Visit:
```
http://localhost:3000
```

3) Chat with the AI. Tool calls display inline statuses (e.g., "using planner…" or "searching docs...").

4) Change the default chat model in `src/config/chat.ts`:
```ts
export const chatModelName = 'openai/gpt-5';
export const maxToolSteps = 10;
```

### Customization
To modify the AI's behavior, edit the system prompt in:
```
src/services/chat/systemPrompt.ts
```

This file contains the `SYSTEM_PROMPT` constant that defines how the AI assistant behaves, what tools it uses, and its output format.

## UI Library

**DaisyUI** is the chosen UI component library for this project. Built on top of Tailwind CSS, DaisyUI provides semantic class names and pre-designed components that make it easy to create beautiful, accessible interfaces.

**Why DaisyUI:**
- **Semantic classes**: Instead of utility-first approach, use meaningful component names like `btn`, `card`, `modal`
- **Tailwind compatible**: Works seamlessly with existing Tailwind utilities
- **No JavaScript required**: Pure CSS components that work with any framework
- **Accessibility focused**: Built-in ARIA attributes and keyboard navigation
- **Lightweight**: Adds minimal overhead to bundle size

**Note**: While the main Teryx app UI doesn't extensively use DaisyUI, the AI assistant is configured to generate React components using DaisyUI classes. This ensures consistent, accessible component generation that follows modern design patterns.

## Tools and Workflows

### AI Tools Available
The AI has access to these tools defined in `src/services/chat/tools.ts`:

- **searchDocsOnWeb**: Semantic web search to find relevant URLs and optionally get summarized answers
- **readUrl**: Extract and read content from specific URLs  
- **plan**: Task management tool to create, manage, and track todo lists for complex multi-step requests
- **notepad**: Simple note-taking tool for the AI to jot down thoughts and maintain context

