"use client";

import ContentRenderer from "./ContentRenderer";

type MessagePart = any;

type MessageType = {
  id: string;
  role: string;
  parts: MessagePart[];
};

export default function UserMessage({ m }: { m: MessageType }) {
  return (
    <div
      className={`max-w-[75ch] rounded-2xl rounded-br-md px-3 py-2 text-sm leading-relaxed space-y-3 bg-surface-dark self-end border border-surface-dark font-semibold opacity-80`}
    >
      {m.parts.map((part: MessagePart, i: number) => {
        if (part.type === "text") {
          return (
            <div key={`${m.id}-${i}`} className="space-y-3">
              <ContentRenderer content={part.text} />
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}
