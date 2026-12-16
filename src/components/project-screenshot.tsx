"use client";

import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import { useRef } from "react";
import type { ProjectPreview } from "@/config/portfolio";
import "./project-screenshot.css";

type Screenshot = Extract<ProjectPreview, { kind: "screenshot" }>;

export function ProjectScreenshot({ shot, compact = false }: { shot: Screenshot; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { src, width, height, title, alt } = shot;

  return (
    <>
      <button
        className="shot-trigger"
        type="button"
        aria-label={`Enlarge ${title} screenshot`}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Image src={src} width={width} height={height} alt={alt} sizes={compact ? "300px" : "(max-width: 760px) 92vw, 720px"} />
        <span aria-hidden="true"><Maximize2 size={15} /></span>
      </button>
      <dialog className="shot-dialog" ref={dialog} aria-label={title} onClick={event => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="shot-bar">
          <span className="mono-label">{title}</span>
          <button type="button" aria-label="Close screenshot" onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
        <Image src={src} width={width} height={height} alt={alt} unoptimized />
      </dialog>
    </>
  );
}
