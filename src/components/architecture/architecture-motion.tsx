"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import type { Diagram, Node } from "./model";
import { buildCues, createTimeline } from "./playback";
import { createSignalRenderer } from "./signal-renderer";

const Inspection = createContext<{ selected: string[]; inspect: (id: string) => void } | null>(null);

export function NodeButton({ node, x, y, children }: { node: Node; x: number; y: number; children: ReactNode }) {
  const context = useContext(Inspection);
  const inspect = () => context?.inspect(node.id);
  return (
    <g transform={`translate(${x} ${y})`} className={`architecture-node node-${node.kind}`}
      data-diagram-node={node.id} data-policy-node={node.boundary}
      role="button" tabIndex={0} aria-label={[node.title, ...node.details].join(" · ")}
      aria-pressed={context?.selected.includes(node.id)}
      onClick={inspect} onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          inspect();
        }
      }}>
      {children}
    </g>
  );
}

type Selection = { index: number; node?: string };

export function ArchitectureMotion({ steps, nodes, children }: Pick<Diagram, "steps" | "nodes"> & { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [run, setRun] = useState(0);
  const step = selection && steps[selection.index];
  const selected = selection?.node ? [selection.node] : step?.nodes ?? [];
  const picked = nodes.find(node => node.id === selection?.node);

  function inspect(id: string) {
    const index = steps.findIndex(item => item.nodes.includes(id));
    if (index >= 0) setSelection({ index, node: id });
  }

  function advance(delta: number) {
    const index = ((selection?.index ?? -1) + delta + steps.length) % steps.length;
    setSelection({ index });
  }

  // Keep the selected stage between the sticky site header and the walkthrough.
  useEffect(() => {
    if (!selection || !ref.current || !panel.current) return;
    const targets = Array.from(ref.current.querySelectorAll<SVGGElement>('[aria-pressed="true"]'))
      .map(node => node.getBoundingClientRect()).filter(rect => rect.width);
    if (!targets.length) return;
    const top = Math.min(...targets.map(rect => rect.top));
    const bottom = Math.max(...targets.map(rect => rect.bottom));
    const limit = window.innerHeight - panel.current.offsetHeight - 24;
    const header = 94;
    if (limit > header && (top < header || bottom > limit)) {
      const center = bottom - top < limit - header ? (top + bottom) / 2 : top + targets[0].height / 2;
      window.scrollBy({ top: center - (limit + header) / 2, behavior: "instant" });
    }
  }, [selection]);

  useEffect(() => {
    const viewport = ref.current;
    if (!viewport || !step) return;
    const edges = viewport.querySelectorAll<SVGGElement>("[data-diagram-edge]");
    for (const edge of edges) {
      if (step.edges?.includes(edge.dataset.diagramEdge!)) edge.dataset.traced = "true";
    }
    return () => { for (const edge of edges) delete edge.dataset.traced; };
  }, [step]);

  useEffect(() => {
    const viewport = ref.current;
    if (!viewport || selection) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || !("IntersectionObserver" in window)) return;

    const renderer = createSignalRenderer(viewport, Array.from(viewport.querySelectorAll<SVGSVGElement>(".architecture-canvas")));
    let intersecting = false;
    let ready = false;
    let disposed = false;
    let lastFrame: { cue: ReturnType<typeof buildCues>[number]; progress: number } | undefined;

    const timeline = createTimeline(
      buildCues(steps),
      { request: frame => window.requestAnimationFrame(frame), cancel: id => window.cancelAnimationFrame(id) },
      (cue, progress) => {
        lastFrame = { cue, progress };
        renderer.paint(cue, progress);
      },
      renderer.canStart,
      () => finish(),
    );

    function updateVisibility() {
      if (disposed) return;
      const visible = ready && intersecting && document.visibilityState === "visible";
      viewport!.dataset.motion = visible ? "visible" : "paused";
      timeline.setVisible(visible);
    }

    const intersection = new IntersectionObserver(([entry]) => {
      if (disposed) return;
      intersecting = entry.isIntersecting;
      if (intersecting) {
        // Give the reader enough of the diagram to follow the first signal.
        const usableHeight = entry.rootBounds?.height ?? window.innerHeight;
        const minimumHeight = Math.min(entry.boundingClientRect.height * .6, usableHeight / 3);
        ready ||= entry.intersectionRect.height >= minimumHeight - 1;
        if (ready) renderer.selectCanvas();
      }
      updateVisibility();
    }, { rootMargin: "-70px 0px -12% 0px", threshold: [0, .15, .3, .45, .6] });

    function resize() {
      if (!ready || !intersecting || document.visibilityState !== "visible") return;
      renderer.selectCanvas();
      if (lastFrame) renderer.paint(lastFrame.cue, lastFrame.progress);
      timeline.recheck();
    }

    function finish() {
      cleanup();
      viewport!.dataset.motion = "complete";
    }

    function reduceMotion(event: MediaQueryListEvent) {
      if (event.matches) finish();
    }

    function cleanup() {
      if (disposed) return;
      disposed = true;
      timeline.dispose();
      renderer.clear();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", timeline.recheck);
      preference.removeEventListener("change", reduceMotion);
      delete viewport!.dataset.cue;
    }

    intersection.observe(viewport);
    document.addEventListener("visibilitychange", updateVisibility);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", timeline.recheck, { passive: true });
    preference.addEventListener("change", reduceMotion);
    return cleanup;
  }, [steps, selection, run]);

  return (
    <div className="flow-explorer">
      <div className="architecture-viewport" ref={ref}>
        <Inspection.Provider value={{ selected, inspect }}>{children}</Inspection.Provider>
      </div>
      <div className="flow-panel" ref={panel} data-open={Boolean(selection)}>
        <div className="flow-toolbar">
          <span className="mono-label">{selection ? `Step ${selection.index + 1} / ${steps.length}` : "Explore the flow"}</span>
          <button className="flow-replay" type="button" aria-label="Replay flow" title="Replay flow"
            onClick={() => {
              setSelection(null);
              setRun(run + 1);
              ref.current?.scrollIntoView({ block: "start" });
            }}><RotateCcw size={16} /></button>
          {selection && <button type="button" aria-label="Previous step" onClick={() => advance(-1)}><ArrowLeft size={17} /></button>}
          <button type="button" ref={start} aria-label={selection ? "Next step" : "Start walkthrough"} onClick={() => advance(1)}>
            {!selection && "Start"}<ArrowRight size={17} />
          </button>
          {selection && <button type="button" onClick={() => { setSelection(null); start.current?.focus({ preventScroll: true }); }}>Done</button>}
        </div>
        <div className="flow-description" aria-live="polite" aria-atomic="true">
          {step ? <>
            <strong>{picked ? [picked.title, ...picked.details].join(" · ") : step.label}</strong>
            {picked && <p>{step.label}</p>}
            <p>{step.example}</p>
          </> : <p>Select a component or step through an example.</p>}
        </div>
      </div>
    </div>
  );
}
