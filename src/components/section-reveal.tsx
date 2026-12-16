"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Fades each page section in once, the first time it scrolls into view.
 * Sections stay visible without JavaScript, and nothing moves for visitors who prefer reduced motion.
 */
export function SectionReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        (target as HTMLElement).dataset.reveal = "shown";
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px -8% 0px" });

    const pending: HTMLElement[] = [];
    for (const section of document.querySelectorAll<HTMLElement>("main > section, .timeline > li, main > figure, main > nav.study-pager")) {
      // Only what starts below the fold is hidden, so the first screen never flashes.
      if (section.dataset.reveal || section.getBoundingClientRect().top < window.innerHeight) continue;
      section.dataset.reveal = "pending";
      pending.push(section);
      observer.observe(section);
    }
    return () => {
      observer.disconnect();
      // A section that never came into view must not stay hidden once nothing is watching it
      // (React runs effects twice in development, and the next run starts from a clean slate).
      for (const section of pending) if (section.dataset.reveal === "pending") delete section.dataset.reveal;
    };
  }, [pathname]);

  return null;
}
