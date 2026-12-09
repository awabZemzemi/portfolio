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

    for (const section of document.querySelectorAll<HTMLElement>("main > section, main > figure, main > nav.study-pager")) {
      // Only what starts below the fold is hidden, so the first screen never flashes.
      if (section.dataset.reveal || section.getBoundingClientRect().top < window.innerHeight) continue;
      section.dataset.reveal = "pending";
      observer.observe(section);
    }
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
