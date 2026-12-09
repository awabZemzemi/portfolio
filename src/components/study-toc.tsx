"use client";

import { useEffect, useState } from "react";

type Entry = { id: string; label: string };

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Table of contents for a case study, read from the page's own section headings and laid out like a move list. */
export function StudyToc() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>("main.study h2"));
    const taken = new Set(headings.map(heading => heading.id).filter(Boolean));
    const visible = new Set<string>();
    const order: string[] = [];
    const observer = new IntersectionObserver(changes => {
      for (const change of changes) {
        const id = (change.target as HTMLElement).dataset.tocSection!;
        if (change.isIntersecting) visible.add(id); else visible.delete(id);
      }
      const current = order.find(id => visible.has(id));
      // Above the first section nothing is current; between sections the last one stays.
      if (current || window.scrollY < 200) setActive(current);
    }, { rootMargin: "-25% 0px -70% 0px" });

    const found = headings.map(heading => {
      if (!heading.id) {
        const base = slug(heading.textContent ?? "") || "section";
        let id = base;
        for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
        taken.add(id);
        heading.id = id;
      }
      // Watch the whole section, so the entry stays current while its body is being read.
      const section = heading.closest<HTMLElement>("section, figure") ?? heading;
      if (!section.dataset.tocSection) {
        section.dataset.tocSection = heading.id;
        order.push(heading.id);
        observer.observe(section);
      }
      return { id: heading.id, label: heading.textContent ?? "" };
    });
    const frame = requestAnimationFrame(() => setEntries(found));
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <nav className="study-toc" aria-label="On this page">
      <p className="mono-label">On this page</p>
      <ol>
        {entries.map(({ id, label }, index) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              <span className="study-toc-number" aria-hidden="true">{index + 1}.</span>{label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
