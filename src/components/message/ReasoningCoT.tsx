"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CaretRightIcon, AcornIcon } from "@phosphor-icons/react";

type Props = {
  text: string;
  collapseAfterMs?: number;
};

export default function ReasoningCoT({ text, collapseAfterMs = 800 }: Props) {
  const [open, setOpen] = useState(false);
  const [hasCollapsed, setHasCollapsed] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setOpen(false);
      setHasCollapsed(true);
    }, collapseAfterMs);
    return () => clearTimeout(t);
  }, [collapseAfterMs]);

  const label = useMemo(() => (open ? "Hide reasoning" : "Show reasoning"), [open]);
  const titleText = hasCollapsed ? "thought" : "thinking";

  useEffect(() => {
    if (!open) return;
    const el = viewportRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
  }, [text, open]);

  return (
    <div className="text-sm text-accent-dim">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-start px-0 py-1 hover:opacity-80 transition"
        aria-expanded={open}
        aria-label={label}
      >
        <div className="flex items-center">
          <div className="flex items-center gap-2">
            <AcornIcon size={16} weight="bold" className="text-accent-dim" />
            <div className="tracking-wide text-sm text-accent-dim">{titleText}</div>
          </div>
          <CaretRightIcon
            size={14}
            weight="bold"
            className={`ml-1 text-accent-dim transition-transform duration-200 ${open ? "rotate-90" : "rotate-0"}`}
            aria-hidden
          />
        </div>
      </button>
      <div className={`${open ? "max-h-[2000px]" : "max-h-0"} overflow-hidden transition-[max-height] duration-300 ease-in-out`}>
        <div ref={viewportRef}>
          <div className="whitespace-pre-wrap break-words leading-relaxed text-accent-dim">
            {text}
          </div>
        </div>
      </div>
    </div>
  );
}

