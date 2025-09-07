"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode, createElement } from "react";
import { generateId } from "ai";

export type ChatSummary = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  lastUpdated: number;
};

export type ChatMessage = {
  id: string;
  role: string;
  parts: any[];
};

const CURRENT_ID_KEY = "teryx.currentChatId";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}


type ChatsContextValue = {
  chats: ChatSummary[];
  currentId: string | null;
  initialized: boolean;
  createChat: () => string;
  setCurrent: (id: string) => void;
};

const ChatsContext = createContext<ChatsContextValue | undefined>(undefined);

function useChatsInternal() {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let aborted = false;
    const load = async () => {
      try {
        const res = await fetch("/api/chats", { cache: "no-store", credentials: "include" });
        const rows = (await res.json()) as Array<{ id: string; title: string | null; createdAt: string }>;
        if (aborted) return;
        const normalized = rows.map((r) => {
          const t = r.title ?? "Untitled";
          const ts = Date.parse(r.createdAt);
          const n = ts || Date.now();
          return { id: r.id, title: t, createdAt: n, updatedAt: n, lastUpdated: n } as ChatSummary;
        });
        setChats(normalized);
        const cid = typeof window !== "undefined" ? localStorage.getItem(CURRENT_ID_KEY) : null;
        const exists = cid ? normalized.some((c) => c.id === cid) : false;
        if (exists) {
          setCurrentId(cid as string);
        } else if (normalized.length > 0) {
          const first = normalized[0].id;
          setCurrentId(first);
          if (typeof window !== "undefined") localStorage.setItem(CURRENT_ID_KEY, first);
        } else {
          setCurrentId(null);
          if (typeof window !== "undefined") localStorage.removeItem(CURRENT_ID_KEY);
        }
      } finally {
        if (!aborted) setInitialized(true);
      }
    };
    load();
    return () => {
      aborted = true;
    };
  }, []);

  

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (currentId) localStorage.setItem(CURRENT_ID_KEY, currentId);
  }, [currentId]);

  const createChat = useCallback(() => {
    const newId = generateId();
    const now = Date.now();
    const optimistic: ChatSummary = { id: newId, title: "Untitled", createdAt: now, updatedAt: now, lastUpdated: now };
    setChats((prev) => [optimistic, ...prev]);
    setCurrentId(newId);
    const run = async () => {
      const res = await fetch("/api/chats", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: newId, title: null }), credentials: "include" });
      if (!res.ok) return;
      const row = (await res.json()) as { id: string; title: string | null; createdAt: string };
      const ts = Date.parse(row.createdAt) || now;
      setChats((prev) => {
        const t = row.title ?? "Untitled";
        const mapped = { id: row.id, title: t, createdAt: ts, updatedAt: ts, lastUpdated: ts } as ChatSummary;
        const others = prev.filter((c) => c.id !== row.id);
        return [mapped, ...others];
      });
    };
    run();
    return newId;
  }, []);

  const setCurrent = useCallback((id: string) => {
    setCurrentId(id);
  }, []);

  

  const orderedChats = useMemo(() => [...chats].sort((a, b) => b.lastUpdated - a.lastUpdated), [chats]);

  return {
    chats: orderedChats,
    currentId,
    initialized,
    createChat,
    setCurrent,
  } as const;
}

export function ChatsProvider({ children }: { children: ReactNode }) {
  const value = useChatsInternal();
  return createElement(ChatsContext.Provider, { value }, children as any);
}

export function useChatStore(): ChatsContextValue {
  const ctx = useContext(ChatsContext);
  if (!ctx) throw new Error("useChatStore must be used within ChatsProvider");
  return ctx;
}
