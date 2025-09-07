"use client";

import type { ReactNode } from "react";
import { BinocularsIcon, BookIcon, PathIcon, NotepadIcon, WrenchIcon } from "@phosphor-icons/react";

type MessagePart = any;

const toolMeta: Record<string, { label: string; icon: ReactNode }> = {
  searchDocs: {
    label: "search docs on web",
    icon: <BinocularsIcon size={18} />
  },
  readUrl: {
    label: "read docs from URL",
    icon: <BookIcon size={18} />
  },
  plan: {
    label: "planner",
    icon: <PathIcon size={18} />
  },
  notepad: {
    label: "notepad",
    icon: <NotepadIcon size={18} />
  }
};

const defaultToolMeta = {
  label: "tool",
  icon: (<WrenchIcon size={18} />) as ReactNode
};

function getToolMeta(name: string) {
  return toolMeta[name] ?? { ...defaultToolMeta, label: name };
}

export default function ToolCallStatus({ part }: { part: MessagePart }) {
  if (!(typeof part.type === "string" && part.type.startsWith("tool-"))) return null;
  const toolName = part.type.slice("tool-".length);
  const meta = getToolMeta(toolName);
  const inProgress = ("state" in part && (part as any).state) && !((part as any).output || (part as any).errorText);
  const failed = !!((part as any).errorText);
  const complete = !inProgress && !failed && ((part as any).output !== undefined);

  return (
    <div className="mt-3 text-sm text-state-success font-mono">
      {inProgress && (
        <span className="inline-flex items-center gap-2">
          {meta.icon}
          using {meta.label}…
        </span>
      )}
      {complete && (
        <span className="inline-flex items-center gap-2">
          {meta.icon}
          used {meta.label}
        </span>
      )}
      {failed && (
        <span className="inline-flex items-center gap-2 text-state-error">
          {meta.icon}
          {meta.label} failed
        </span>
      )}
    </div>
  );
}
