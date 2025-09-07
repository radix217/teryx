"use client";

import { FeatherIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";

export default function PromptBar({
  onSend,
  disabled = false,
}: {
  onSend: (text: string) => void;
  disabled?: boolean;
}) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const maxHeight = 200;
  const [isExpanded, setIsExpanded] = useState(false);
  const collapsedThreshold = 56;

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const next = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${next}px`;
    setIsExpanded(el.scrollHeight > collapsedThreshold);
  };

  const send = () => {
    if (disabled || !value.trim()) return;
    onSend(value);
    setValue("");
    setIsExpanded(false);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    send();
  };

  return (
    <div className={`border-[1.5] border-dashed border-[#d8d8cf] bg-surface-light backdrop-blur w-full mx-auto max-w-4xl mb-4 ${isExpanded ? 'rounded-[16px]' : 'rounded-full'}`}>
      <form
        onSubmit={submit}
        className="flex items-center gap-2 px-4 py-2"
      >
        <textarea
          ref={textareaRef}
          rows={1}
          className={`w-full bg-transparent p-3 pr-16 focus:outline-none resize-none overflow-y-auto text-base ${disabled ? 'opacity-50' : ''}`}
          placeholder={disabled ? 'responding...' : 'type a message...'}
          value={value}
          disabled={disabled}
          onChange={(e) => {
            if (disabled) return;
            setValue(e.target.value);
            requestAnimationFrame(autoResize);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          style={{ maxHeight }}
        />
        <button
          className={`rounded-full px-4 py-2 font-medium border border-transparent bg-gradient-to-tr from-[var(--color-accent-dim)] via-[color-mix(in_oklab,_var(--color-accent-dim)_30%,_var(--color-accent))] to-[var(--color-accent)] text-white transition-all duration-300 ease-in-out hover:opacity-90 ${disabled ? 'opacity-50' : ''} flex items-center`}
          type="submit"
          disabled={disabled}
        >
          <span>Ask</span>
          <FeatherIcon size={18} weight="regular" className="ml-2" />
        </button>
      </form>
    </div>
  );
}
