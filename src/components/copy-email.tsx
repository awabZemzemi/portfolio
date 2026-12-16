"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState("");
  const address = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!status) return;
    const timeout = setTimeout(() => setStatus(""), 3200);
    return () => clearTimeout(timeout);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied");
    } catch {
      if (address.current) window.getSelection()?.selectAllChildren(address.current);
      setStatus("Copy the selected address manually");
    }
  }

  return <div className="contact-copy">
    <button type="button" onClick={copy} aria-label={`Copy email address ${email}`}>
      <span ref={address}>{email}</span>
      {status === "Copied" ? <Check size={16} /> : <Copy size={16} />}
    </button>
    <span role="status">{status}</span>
  </div>;
}
