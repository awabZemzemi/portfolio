"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { ProjectPreview } from "@/config/portfolio";
import { ProjectScreenshot } from "./project-screenshot";

export function Replay({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setRun(1);
        observer.disconnect();
      }
    }, { threshold: .4 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <figure ref={ref} className="preview-frame">
      <figcaption className="preview-bar">
        <span className="mono-label">{title}</span>
        <button className="preview-replay" type="button" aria-label={`Replay ${title}`} onClick={() => setRun(run + 1)}>
          <RotateCcw size={15} /> Replay
        </button>
      </figcaption>
      <div key={run} className="preview-stage" data-playing={run > 0 || undefined}>{children}</div>
    </figure>
  );
}

// Four notes from the Neo4j seed. Lines join notes that reference each other in either direction.
const notes = [
  { id: "002", x: 18, y: 37, title: "Vector DB", detail: "Shares the RAG tag with the debugging note." },
  { id: "004", x: 42, y: 68, title: "Debugging", detail: "Links the vector database and LangGraph notes." },
  { id: "005", x: 62, y: 29, title: "LangGraph", detail: "References the note about debugging retrieval." },
  { id: "008", x: 83, y: 60, title: "Evaluation", detail: "References the LangGraph note and carries the LangSmith tag." },
];

function NoteMap() {
  const [selected, setSelected] = useState(1);
  const note = notes[selected];
  return (
    <div className="note-map">
      <div className="note-network" role="group" aria-label="Select a sample note to inspect its connections">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {notes.slice(1).map((node, i) => (
            <line key={node.id} x1={notes[i].x} y1={notes[i].y} x2={node.x} y2={node.y}
              data-active={i === selected || i + 1 === selected} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        {notes.map((item, i) => (
          <button key={item.id} type="button" style={{ left: item.x + "%", top: item.y + "%" }}
            onClick={() => setSelected(i)} aria-pressed={i === selected}>
            <span>{item.id}</span>{item.title}
          </button>
        ))}
      </div>
      <p aria-live="polite"><strong>tech-{note.id}</strong> {note.detail}</p>
    </div>
  );
}

export function Gallery({ slides, name }: { slides: Extract<ProjectPreview, { kind: "gallery" }>["slides"]; name: string }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  return (
    <figure className="preview-frame" aria-label={`${name} previews`}>
      <figcaption className="preview-bar">
        <span aria-live="polite" className="mono-label">{slide.title}</span>
        <span className="preview-steps">
          <button type="button" aria-label={`Previous ${name} preview`} onClick={() => setIndex((index + slides.length - 1) % slides.length)}><ArrowLeft size={17} /></button>
          <span>{index + 1} / {slides.length}</span>
          <button type="button" aria-label={`Next ${name} preview`} onClick={() => setIndex((index + 1) % slides.length)}><ArrowRight size={17} /></button>
        </span>
      </figcaption>
      <div className="preview-stage">
        {slide.kind === "graph" ? <NoteMap /> : <ProjectScreenshot shot={slide} compact />}
      </div>
    </figure>
  );
}
