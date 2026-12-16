"use client";

import { Play, X } from "lucide-react";
import { useRef } from "react";
import "./project-demo.css";

const recordings: Record<string, { title: string; duration: string; source: string; transcript: string }> = {
  "aiops-agent": {
    title: "Investigating a crash loop",
    duration: "0:19",
    source: "Kind lab · Saved collector output and manual diagnosis",
    transcript: "The container restarted 2,874 times. Its logs report a database connection failure. Checking the manifest reveals that the test workload prints the error and exits with code 1 on every start.",
  },
  "5g-spec-assistant": {
    title: "Tracing a 5G answer to its source",
    duration: "0:20",
    source: "5G Spec Assistant · Interface replay with saved benchmark A01",
    transcript: "The question asks how the SMF, UPF and data network connect. The answer names N4 and N6. The retrieval panel shows the ranked passages. Opening citation S1 leads to TS 23.501, clause 4.2.7.",
  },
  "second-brain": {
    title: "From a note to its connections",
    duration: "0:19",
    source: "Second Brain · Local interface with sample responses and a saved Neo4j graph",
    transcript: "A note about debugging a retrieval problem is added and found by searching for debugging. In the sample graph, tech-004 connects to notes about vector databases and LangGraph.",
  },
  sentinelml: {
    title: "Scoring a transaction",
    duration: "0:17",
    source: "SentinelML · Local processing and inference functions with synthetic data",
    transcript: "The worker transforms a €2,450 transaction. An Isolation Forest fitted locally on 512 synthetic examples scores it 0.3015. The score exceeds the demo threshold of 0.10 and the worker flags it. This isolated run bypasses Kafka and MLflow.",
  },
};

export function ProjectDemo({ id, compact = false }: { id: string; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const demo = recordings[id];
  if (!demo) return null;
  function open() {
    const player = video.current;
    if (!player) return;
    dialog.current?.showModal();
    player.src = `/demos/${id}.mp4`;
    // If playback is blocked, the native play control remains available.
    void player.play().catch(() => {});
  }

  return <>
    <button type="button" className={compact ? "demo-trigger" : "button primary"} onClick={open}
      aria-haspopup="dialog" aria-label={`Watch demo · ${demo.title} · ${demo.duration}`}>
      <Play size={15} fill="currentColor" />{compact ? "Demo" : "Watch demo"} <span>{demo.duration}</span>
    </button>
    <dialog className="demo-dialog" ref={dialog} data-surface="dark" aria-label={demo.title}
      onClick={e => { if (e.target === dialog.current) dialog.current?.close(); }}
      onClose={() => {
        const player = video.current;
        if (!player) return;
        player.pause();
        player.removeAttribute("src");
        player.load();
      }}>
      <div className="demo-heading">
        <strong>{demo.title}</strong>
        <button type="button" aria-label="Close demo" onClick={() => dialog.current?.close()}><X size={21} /></button>
      </div>
      <video ref={video} controls playsInline muted preload="none" width="1280" height="720" aria-label={demo.title} aria-describedby={`${id}-demo-text`} />
      <div className="demo-caption">
        <p>{demo.source}</p>
        <details><summary>Read walkthrough</summary><p id={`${id}-demo-text`}>{demo.transcript}</p></details>
      </div>
    </dialog>
  </>;
}
