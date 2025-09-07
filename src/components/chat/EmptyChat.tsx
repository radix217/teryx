"use client";

import Image from "next/image";

export default function EmptyChat() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] py-8 text-center select-none">
      <div className="relative h-64 w-80 mb-0 opacity-95">
        <Image src="/images/teryx2.webp" alt="Logo" fill sizes="256px" className="object-contain" priority />
      </div>
      <div className="-mt-1 text-2xl md:text-3xl font-semibold tracking-tight">Hi I'm Teryx, Wanna Code?</div>
      <div className="mt-3 w-full max-w-3xl px-2">
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <HintCard title="Explain this code" desc="Paste a snippet and get a clear explanation" />
          <HintCard title="Fix this error" desc="Drop an error or stacktrace to debug fast" />
          <HintCard title="Write a function" desc="Describe what you need; I’ll code it" />
          <HintCard title="Refactor for speed" desc="Improve readability and performance" />
          <HintCard title="Generate tests" desc="Create unit tests for your module" />
        </div>
      </div>
    </div>
  );
}

type CardProps = { title: string; desc: string };

function HintCard({ title, desc }: CardProps) {
  return (
    <div className="min-w-[240px] max-w-[260px] snap-start rounded-xl bg-surface-dark px-5 py-4 text-left cursor-pointer">
      <div className="text-sm font-semibold text-text opacity-70">{title}</div>
      <div className="mt-1 text-xs text-text opacity-40">{desc}</div>
    </div>
  );
}

