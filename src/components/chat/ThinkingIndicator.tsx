"use client";

import { LightningIcon } from "@phosphor-icons/react";

export default function ThinkingIndicator() {
  return (
    <div
      className="max-w-[75ch] rounded-lg p-3 text-base leading-relaxed bg-surface-light self-start"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex items-center gap-2">
        <LightningIcon
          size={20}
          weight="fill"
          className="text-accent animate-pulse animate-shake"
        />
        <span className="sr-only">Thinking</span>
      </div>
    </div>
  );
}
