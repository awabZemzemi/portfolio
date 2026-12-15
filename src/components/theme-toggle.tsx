"use client";

import { useEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark";
const storageKey = "portfolio-theme";

const currentTheme = (): Theme => document.documentElement.dataset.theme === "light" ? "light" : "dark";

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function savedTheme() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

/** "Switch sides": swaps the dark and light themes and remembers the choice. */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, currentTheme, (): Theme => "dark");

  useEffect(() => {
    // Until the visitor chooses a side, keep following the system setting.
    const system = window.matchMedia("(prefers-color-scheme: light)");
    const follow = () => {
      if (!savedTheme()) document.documentElement.dataset.theme = system.matches ? "light" : "dark";
    };
    system.addEventListener("change", follow);
    return () => system.removeEventListener("change", follow);
  }, []);

  useEffect(() => {
    // The browser chrome takes the page colour of the side in play.
    const page = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
    if (page) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", page);
  }, [theme]);

  const next: Theme = theme === "light" ? "dark" : "light";
  function switchSides() {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // Storage is unavailable: the choice lasts for this page only.
    }
  }

  return (
    <button type="button" className="theme-toggle" aria-label={`Switch sides: use the ${next} theme`} onClick={switchSides}>
      <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false">
        <rect x="1.5" y="1.5" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M1.5 16.5v-15h15z" fill="currentColor" />
      </svg>
      <span>Switch sides</span>
    </button>
  );
}
