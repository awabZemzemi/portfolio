"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/** A code or log excerpt on a dark surface, with its language and a copy button. */
export function CodeBlock({ language, label, code, wrap = false }: { language: string; label?: string; code: string; wrap?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return; // Clipboard access was refused: the text can still be selected by hand.
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  const Icon = copied ? Check : Copy;
  return (
    <figure className="code-block" data-surface="dark">
      <figcaption>
        <span className="code-language">{language}</span>
        <button type="button" className="code-copy" onClick={copy}>
          <Icon size={14} aria-hidden="true" /><span>{copied ? "Copied" : "Copy"}</span>
        </button>
        <span className="sr-only" role="status">{copied ? "Copied to clipboard" : ""}</span>
      </figcaption>
      <pre tabIndex={0} aria-label={label ?? `${language} excerpt`} data-wrap={wrap || undefined}><code>{code}</code></pre>
    </figure>
  );
}
