"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";

const count = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const points = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const results = [
  { value: 1880, label: "Items processed at Bit&Books", href: "#bit-and-books" },
  { value: 6020, label: "3GPP passages indexed", href: "/projects/5g-spec-assistant#spec-architecture-title" },
  { value: 18.05, label: "Recall@5 gain on 30 questions", href: "/projects/5g-spec-assistant#spec-retrieval-title", gain: true },
  { value: 31, label: "Second Brain evaluation cases", href: "/projects/second-brain#evaluation" },
];

function FigureValue({ value, gain }: { value: number; gain?: boolean }) {
  const number = useRef<HTMLSpanElement>(null);
  const format = gain ? points : count;
  const text = format.format(value);
  useEffect(() => {
    const target = number.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!target || reduced.matches || !("IntersectionObserver" in window)) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now: number) {
        const t = reduced.matches ? 1 : Math.min(1, Math.max(0, now - start) / 720);
        target!.textContent = format.format(value * (1 - (1 - t) ** 3));
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }, { threshold: .5 });
    observer.observe(target);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value, format]);

  return <>
    <span className="sr-only">{text}{gain && " percentage points"} </span>
    <strong aria-hidden="true">{gain && "+"}<span ref={number}>{text}</span>{gain && <small> pp</small>}</strong>
  </>;
}

export function Impact() {
  return <section className="impact" aria-label="Engineering impact">
    {results.map(item => <Link key={item.href} href={item.href} prefetch={false}>
      <FigureValue value={item.value} gain={item.gain} />
      <ArrowUpRight size={16} aria-hidden="true" />
      <span>{item.label}</span>
    </Link>)}
  </section>;
}
