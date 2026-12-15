import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ChessPiece } from "@/components/chess/pieces";
import { Navigation } from "@/components/navigation";
import { SiteFooter } from "@/components/site-footer";
import { education, experience, profile, projects } from "@/config/portfolio";
import "./not-found.css";

export const metadata: Metadata = { title: `Illegal move — ${profile.name}` };

// A knight on its home square and the one square it can never reach in a single move: straight ahead.
const knight = 12;
const target = 4;

export default function NotFound() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navigation hasProjects={projects.length > 0} hasExperience={experience.length + education.length > 0} projectPage highlight={null} />
      <main id="main" className="shell not-found" tabIndex={-1}>
        <div className="board-texture" aria-hidden="true" />
        <div>
          <p className="mono-label section-kicker">404 · Page not found</p>
          <h1>Illegal move.</h1>
          <p className="intro">That square isn’t on the board. The page may have moved, or the address has a typo.</p>
          <div className="hero-actions">
            <Link className="button primary" href="/">Back to home</Link>
            <Link className="editorial-link" href="/#projects">See the projects<ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="mini-board" aria-hidden="true">
          {Array.from({ length: 16 }, (_, index) => (
            <span key={index} data-tone={(Math.floor(index / 4) + index % 4) % 2 ? "dark" : "light"} data-illegal={index === target || undefined}>
              {index === knight && <ChessPiece type="n" side="w" />}
            </span>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
