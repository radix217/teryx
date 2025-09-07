"use client";

import { useEffect, useMemo } from "react";
import { useChat } from "@ai-sdk/react";
import UserMessage from "../message/UserMessage";
import AssistantMessage from "../message/AssistantMessage";
import EmptyChat from "./EmptyChat";
import ThinkingIndicator from "./ThinkingIndicator";
import PromptBar from "./PromptBar";
import { useRouter } from "next/navigation";
import { useChatStore } from "../../stores/chat";

export default function ChatView({ chatId, initialMessages }: { chatId?: string; initialMessages?: any[] }) {

  const normalizedInitial = useMemo(() => {
    if (!Array.isArray(initialMessages)) return undefined;
    return initialMessages.map((m: any) => {
      if (Array.isArray(m?.parts)) return { id: m.id, role: m.role, content: m.parts };
      if (Array.isArray(m?.content)) return { id: m.id, role: m.role, content: m.content };
      const text = typeof m?.content === 'string' ? m.content : '';
      return { id: m.id, role: m.role, content: [{ type: 'text', text }] };
    });
  }, [initialMessages]);

  const chatOptions = useMemo(() => ({
    ...(chatId ? { id: chatId } : {}),
    ...(normalizedInitial ? { initialMessages: normalizedInitial } : {}),
  }), [chatId, normalizedInitial]);

  const { messages, status, sendMessage, id } = useChat(
    chatOptions as any
  );

  const router = useRouter();
  const { setCurrent } = useChatStore();

  useEffect(() => {
    if (chatId) return;
    if (typeof id === 'string' && id.trim().length > 0) {
      setCurrent(id);
      router.replace(`/chat/${id}`);
    }
  }, [chatId, id, router, setCurrent]);

  const showSpinner = status === "submitted";

  function asParts(m: any) {
    if (Array.isArray(m?.parts)) return m.parts;
    if (Array.isArray(m?.content)) return m.content;
    const text = typeof m?.content === 'string' ? m.content : '';
    return [{ type: 'text', text }];
  }

  const displayMessages = useMemo(() => {
    const hookHasRichParts = Array.isArray(messages) && messages.length > 0 && messages.some((m: any) => Array.isArray(m?.content) || Array.isArray(m?.parts));
    if (hookHasRichParts) return messages as any[];
    if (Array.isArray(initialMessages) && initialMessages.length > 0) return initialMessages as any[];
    if (Array.isArray(messages)) return messages as any[];
    return [] as any[];
  }, [messages, initialMessages]);

  const handleSend = (text: string) => {
    if (!text.trim() || status === "submitted" || status === "streaming")
      return;
    sendMessage({ text });
  };

  useEffect(() => {
    // debug hydration
    // console.log('hydrated messages', messages);
  }, [messages]);


  return (
    <div className="flex h-full min-h-screen flex-col bg-surface-light">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl p-4 space-y-3 flex flex-col">
          {displayMessages.length === 0 && !showSpinner && <EmptyChat />}
          {displayMessages.length > 0 && <div className="h-6" />}
          {displayMessages.map((m: any) => {
            const normalized = { ...m, parts: asParts(m) };
            return m.role === "user" ? (
              <UserMessage key={m.id} m={normalized} />
            ) : (
              <AssistantMessage key={m.id} m={normalized} />
            );
          })}
          {showSpinner && <ThinkingIndicator />}
        </div>
      </div>

      <PromptBar
        onSend={handleSend}
        disabled={status === 'submitted' || status === 'streaming'}
      />
    </div>
  );
}

