"use client";

import React, { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import CodeBlock from "./CodeBlock";

function CodeBlockWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative group">
      {children}
    </div>
  );
}

type Segment = { kind: "markdown"; text: string } | { kind: "react"; code: string };

function splitContent(input: string): Segment[] {
  const result: Segment[] = [];
  const regex = /<react>([\s\S]*?)<\/react>/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      result.push({ kind: "markdown", text: input.slice(lastIndex, match.index) });
    }
    result.push({ kind: "react", code: match[1].trim() });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < input.length) {
    result.push({ kind: "markdown", text: input.slice(lastIndex) });
  }
  return result;
}

// ReactBlock is now responsible for compiling and rendering <react> code

function MarkdownChunk({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[
        rehypeKatex as any,
      ]}
      components={{
        pre({ children }) {
          const child: any = Array.isArray(children) ? (children as any)[0] : (children as any);
          const className = child?.props?.className || "";
          const match = /language-([\w+-]+)/.exec(className);
          let codeText = "";
          const rawChildren = child?.props?.children;
          if (typeof rawChildren === "string") codeText = rawChildren;
          else if (Array.isArray(rawChildren)) codeText = rawChildren.join("");
          else if (rawChildren != null) codeText = String(rawChildren);

          return (
            <div className="my-2">
              <CodeBlockWrapper>
                <CodeBlock code={codeText.replace(/\n$/, "")} lang={(match?.[1] as any) || "tsx"} />
              </CodeBlockWrapper>
            </div>
          );
        },
        code({ inline, children, ...props }: any) {
          if (inline) {
            return (
              <code
                className="rounded bg-surface-light px-1 py-0.5 text-[0.9em]"
                {...props}
              >
                {children}
              </code>
            );
          }
          return <code {...props}>{children}</code>;
        },
        a({ href, children }) {
          return (
            <a href={href || "#"} target="_blank" rel="noreferrer noopener" className="underline">
              {children}
            </a>
          );
        },
        p({ children }) {
          return <p className="whitespace-pre-wrap">{children}</p>;
        },
        ul({ children }) {
          return <ul className="list-disc pl-6 space-y-1">{children}</ul>;
        },
        ol({ children }) {
          return <ol className="list-decimal pl-6 space-y-1">{children}</ol>;
        },
      }}
    >
      {text}
    </ReactMarkdown>
  );
}

export default function ContentRenderer({ content }: { content: string }) {
  const segments = useMemo(() => splitContent(content), [content]);
  return (
    <div className="prose-lg dark:prose-invert max-w-none">
      {segments.map((seg, idx) => (
        <div key={idx}>
          {seg.kind === "markdown" ? (
            <MarkdownChunk text={seg.text} />
          ) : (
            <div className="my-2">
              <CodeBlockWrapper>
                <CodeBlock code={seg.code} lang={"tsx" as any} isReactCode />
              </CodeBlockWrapper>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
