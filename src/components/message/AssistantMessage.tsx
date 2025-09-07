"use client";

import ContentRenderer from "./ContentRenderer";
import ToolCallStatus from "./ToolCallStatus";
import ReasoningCoT from "./ReasoningCoT";

type MessagePart = any;

type MessageType = {
  id: string;
  role: string;
  parts: MessagePart[];
};

export default function AssistantMessage({ m }: { m: MessageType }) {
  return (
    <div
      className={`max-w-[75ch] rounded-lg p-3 text-sm leading-relaxed space-y-3 bg-surface-light self-start`}
    >
      {m.parts.map((part: MessagePart, i: number) => {

        if (part.type === "text") {
          return (
            <div key={`${m.id}-${i}`} className="space-y-3">
              <ContentRenderer content={part.text} />
            </div>
          );
        }

        if (typeof part.type === "string" && part.type.startsWith("tool-")) {
          return <ToolCallStatus key={`${m.id}-${i}`} part={part} />;
        }

        if (part.type === 'reasoning') {
          return <ReasoningCoT key={`${m.id}-${i}`} text={part.text} />;
        }
      }
      )}
    </div>
  );
}
