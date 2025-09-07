"use client";

import { useRouter } from "next/navigation";
import { useChatStore } from "../../stores/chat";
import { PlusIcon } from "@phosphor-icons/react";
import Link from "next/link";

export default function Sidebar() {
  const router = useRouter();
  const { chats, currentId, createChat, setCurrent } = useChatStore();

  return (
    <div className="flex flex-col gap-3">
      <div className="sticky top-0 z-10 -mx-4 px-4 pt-5 pb-2 bg-surface-dark border-b border-surface-dark flex flex-col items-stretch gap-4">
        <div className="flex items-center gap-1 px-2 text-lg font-bold tracking-wide opacity-25">
          <span className="leading-none">{"<teryx/>"}</span>
        </div>
        <button
          className="w-full rounded-full bg-accent text-white px-3 py-1.5 text-sm transition-colors transition-opacity duration-200 ease-in-out hover:opacity-70 flex items-center justify-center gap-2 font-semibold opacity-60"
          onClick={() => {
            const id = createChat();
            setCurrent(id);
            router.push(`/chat/${id}`);
          }}
        >
          <PlusIcon size={14} weight="bold" />
          <span>new chat</span>
        </button>
      </div>
      <div className="flex flex-col gap-1 pr-1" aria-label="Chats">
        {chats.length === 0 && (
          <div className="px-3 py-2 text-sm text-accent-dim">No chats yet</div>
        )}
        {chats.map((c) => (
          <Link
            prefetch
            key={c.id}
            href={`/chat/${c.id}`}
            className={`text-left rounded-lg px-3 py-2 text-sm hover:bg-surface-light truncate ${
              c.id === currentId ? "bg-surface-light" : ""
            }`}
            onClick={() => { setCurrent(c.id); }}
            title={c.title}
          >
            {c.title || "Untitled"}
          </Link>
        ))}
      </div>
    </div>
  );
}


