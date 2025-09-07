"use client";

import { useChatStore } from "../../stores/chat";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import ChatView from "../../components/chat/ChatView";

export default function ChatPage() {
  const router = useRouter();
  const { currentId, initialized } = useChatStore() as any;

  useEffect(() => {
    if (!initialized) return;
    if (currentId) {
      router.replace(`/chat/${currentId}`);
      return;
    }
  }, [initialized, currentId, router]);

  if (!initialized) return null;
  if (currentId) return null; // will redirect above
  return <ChatView />;
}
