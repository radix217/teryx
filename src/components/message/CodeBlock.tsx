"use client";

import React, { useDeferredValue, useEffect, useRef, useState } from "react";
import * as Babel from "@babel/standalone";
import type { BundledLanguage, BundledTheme } from "shiki/bundle/web";
import { codeToHast } from "shiki/bundle/web";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AtomIcon, CopyIcon, CheckIcon, EggCrackIcon } from "@phosphor-icons/react";

type Props = {
  code: string;
  lang?: BundledLanguage;
  theme?: BundledTheme | string | Record<string, any>;
  className?: string;
  isReactCode?: boolean;
};

export default function CodeBlock({ code, lang = "tsx", theme = "solarized-dark", className, isReactCode = false }: Props) {
  const [node, setNode] = useState<React.ReactNode>(null);
  const [bg, setBg] = useState<string | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewNode, setPreviewNode] = useState<React.ReactNode | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewActive, setPreviewActive] = useState(false);
  const deferredCode = useDeferredValue(code);
  const debounceRef = useRef<number | null>(null);

  // Simple memoized cache to avoid re-highlighting identical content
  const cache = useRef(new Map<string, { jsx: React.ReactNode; bg?: string }>());

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      const themeKey = typeof theme === "string" ? theme : theme && (theme as any).name ? (theme as any).name : JSON.stringify(theme || "");
      const cacheKey = deferredCode + "|" + lang + "|" + themeKey;
      const cached = cache.current.get(cacheKey);
      if (cached) {
        if (!cancelled) {
          setNode(cached.jsx);
          setBg(cached.bg);
        }
        return;
      }

      let hast: any | null = null;
      try {
        hast = await codeToHast(deferredCode, { lang, theme });
      } catch (_err) {
        hast = null;
      }
      if (cancelled) return;
      if (hast) {
        let nextBg: string | undefined = undefined;
        const pre = findPre(hast);
        const style = pre && pre.properties ? pre.properties.style : undefined;
        if (typeof style === "string") {
          const m = style.match(/background(?:-color)?:\s*([^;]+)/i);
          if (m && m[1]) nextBg = m[1].trim();
        }
        if (pre) {
          pre.properties = pre.properties || {};
          const existing = typeof pre.properties.style === "string" ? pre.properties.style : "";
          const append = "white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere;";
          pre.properties.style = existing ? existing + "; " + append : append;
        }
        const jsxNode = toJsxRuntime(hast, { Fragment, jsx, jsxs });
        cache.current.set(cacheKey, { jsx: jsxNode, bg: nextBg });
        setNode(jsxNode);
        setBg(nextBg);
      } else {
        const fallback = (
          <pre>
            <code>{deferredCode}</code>
          </pre>
        );
        cache.current.set(cacheKey, { jsx: fallback, bg: undefined });
        setNode(fallback);
        setBg(undefined);
      }
    };

    // Debounce to avoid running on every token while streaming
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(run, 120);

    return () => {
      cancelled = true;
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [deferredCode, lang, theme]);

  function guessComponentName(src: string): string | null {
    const funcDecl = /\bfunction\s+([A-Z][A-Za-z0-9_]*)\s*\(/.exec(src);
    if (funcDecl?.[1]) return funcDecl[1];
    const constFunc = /\bconst\s+([A-Z][A-Za-z0-9_]*)\s*=\s*function\b/.exec(src);
    if (constFunc?.[1]) return constFunc[1];
    const arrowFunc = /\bconst\s+([A-Z][A-Za-z0-9_]*)\s*=\s*\(/.exec(src);
    if (arrowFunc?.[1]) return arrowFunc[1];
    return null;
  }

  function openPreview() {
    setPreviewError(null);
    setPreviewNode(null);
    setShowPreview(true);
    try {
      const transformed =
        Babel.transform(code, {
          filename: "react-preview.tsx",
          presets: [["env", { modules: "commonjs" }], "react", "typescript"],
          sourceType: "unambiguous",
          sourceMaps: false,
          comments: false,
          compact: true,
        }).code || "";
      const guessed = guessComponentName(code);
      const fn = new Function(
        "React",
        `"use strict"; const exports = {}; const module = { exports };
         const require = (name) => { if (name === "react") return React; throw new Error("unsupported module: " + name); };
         ${transformed}
         const __exp = typeof module.exports === 'function' ? module.exports : (exports && (exports.default ?? exports.Component));
         if (typeof __exp === 'function') { return React.createElement(__exp); }
         ${guessed ? `if (typeof ${guessed} === 'function') { return React.createElement(${guessed}); }` : ""}
         return null;`
      );
      const out = fn(React);
      if (!out || !React.isValidElement(out)) {
        throw new Error("invalid React element");
      }
      setPreviewNode(out);
    } catch (err: any) {
      setPreviewError(err?.message ? String(err.message) : "failed to render preview");
    }
    window.setTimeout(() => setPreviewActive(true), 20);
  }

  return (
    <div
      className={"my-4 rounded-2xl border border-surface-dark text-sm " + (className || "")}
      style={bg ? { backgroundColor: bg } : undefined}
    >
      <div className="flex items-center justify-between px-4 py-2 border-b border-surface-dark/10 text-white">
        <div className="font-mono text-xs opacity-80">{lang}</div>
        <div className="flex items-center gap-2">
          {isReactCode && (
            <button
              type="button"
              onClick={openPreview}
              className="rounded-full px-3 py-1 text-xs bg-surface-light text-accent hover:bg-surface-light/80 transition inline-flex items-center gap-1.5"
              title="Preview"
            >
              <EggCrackIcon size={14} />
              <span>Preview</span>
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1200);
              } catch {}
            }}
            className="rounded-full h-7 w-7 text-xs bg-black/10 hover:bg-black/20 transition inline-flex items-center justify-center"
            title={copied ? "Copied" : "Copy"}
          >
            {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
          </button>
        </div>
      </div>
      <div className="overflow-x-hidden p-5">
        {node ?? (
          <pre>
            <code>{code}</code>
          </pre>
        )}
      </div>
      {showPreview && (
        <div className="fixed inset-0 z-50">
          <div
            className={
              `absolute inset-0 bg-black transition-opacity duration-300 ${previewActive ? 'opacity-60' : 'opacity-0'}`
            }
            onClick={() => {
              setPreviewActive(false);
              window.setTimeout(() => setShowPreview(false), 300);
            }}
          />
          <div
            className={
              `absolute right-0 top-0 h-full w-[min(92vw,760px)] md:w-[680px] max-w-[92vw] border-l border-surface-dark bg-surface-light text-foreground shadow-xl transition-transform duration-300 ease-out ${previewActive ? 'translate-x-0' : 'translate-x-full'}`
            }
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-surface-dark/60">
              <div className="text-sm font-medium">Preview</div>
              <button
                type="button"
                onClick={() => {
                  setPreviewActive(false);
                  window.setTimeout(() => setShowPreview(false), 300);
                }}
                className="rounded-md border border-surface-dark/70 px-2 py-1 text-xs hover:bg-white/10 transition"
              >
                Close
              </button>
            </div>
            <div className="p-4 overflow-auto h-[calc(100%-49px)]">
              <div className="bg-white dark:bg-neutral-900 rounded-lg p-4 border border-surface-dark/60">
                {previewError && (
                  <div className="text-sm text-state-error">{previewError}</div>
                )}
                {!previewError && !previewNode && (
                  <div className="text-sm opacity-70">Rendering…</div>
                )}
                {!previewError && previewNode}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function findPre(node: any): any | undefined {
  if (!node) return undefined;
  if (node.type === "element" && node.tagName === "pre") return node;
  if (Array.isArray(node.children)) {
    for (const c of node.children) {
      const r = findPre(c);
      if (r) return r;
    }
  }
  return undefined;
}

