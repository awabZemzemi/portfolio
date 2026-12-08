import { StudyReveal } from "./study-reveal";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "./icons";

type Source = { label: string; path: string; href: string };

export type StudyStat = { value: string; label: string; detail?: string };

function StatTiles({ items }: { items: readonly StudyStat[] }) {
  return (
    <dl className="stat-tiles" aria-label="Engineering evidence">
      {items.map(({ value, label, detail }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className="stat-value" data-placeholder={value.startsWith("{{") || undefined}>{value}</dd>
          {detail && <dd className="stat-detail">{detail}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function StudyOverview({ title, subtitle, category, objective, objectiveLabel, status, technologies, technologiesLabel = "Key technologies", contribution, repository, repositories, preview, stats, children }: {
  title: string;
  subtitle?: string;
  category: string;
  objective: string;
  objectiveLabel?: string;
  status?: string;
  technologies: string[];
  technologiesLabel?: string;
  contribution: string;
  repository: string;
  repositories?: readonly { label: string; href: string }[];
  preview?: ReactNode;
  stats?: readonly StudyStat[];
  children?: ReactNode;
}) {
  const sources = repositories?.length ? repositories : [{ label: "View repository", href: repository }];
  return (
    <header className="study-overview">
      <Link href="/#projects" className="study-back"><ArrowLeft size={14} aria-hidden="true" />Selected work</Link>
      <div className="study-overview-meta">
        <p className="mono-label section-kicker">{category}</p>
        {status && <span className="study-status mono-label">{status}</span>}
      </div>
      <div className="study-title-row">
        <h1>{title}</h1>
        <div className="study-repository-links">
          {sources.map(({ label, href }) => <a key={href} className="button secondary" href={href}><GitHubIcon size={17} />{label}</a>)}
        </div>
      </div>
      <div className="study-overview-grid">
        <div>
          {subtitle && <p className="study-subtitle">{subtitle}</p>}
          {objectiveLabel && <p className="mono-label section-kicker study-objective-label">{objectiveLabel}</p>}
          <p className="study-objective">{objective}</p>
          <ul className="study-technologies" role="list" aria-label={technologiesLabel}>
            {technologies.map(technology => <li key={technology}>{technology}</li>)}
          </ul>
        </div>
        <div>
          {preview}
          <aside className="study-contribution" aria-label="My contribution">
            <p className="mono-label section-kicker">My contribution</p>
            <p>{contribution}</p>
          </aside>
        </div>
      </div>
      {stats?.length ? <StatTiles items={stats} /> : null}
      {children}
    </header>
  );
}

export function StudyDecisions({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <section className="section-row" aria-labelledby="decisions-title">
      <h2 id="decisions-title">Engineering decisions</h2>
      <StudyReveal className="study-decisions">
        {items.map(([label, body]) => <div key={label}><h3>{label}</h3><p>{body}</p></div>)}
      </StudyReveal>
    </section>
  );
}

export function StudySources({ sources }: { sources: readonly Source[] }) {
  return (
    <section className="section-row" aria-labelledby="source-title">
      <h2 id="source-title">Implementation references</h2>
      <ul className="study-source-list" role="list">
        {sources.map(source => (
          <li key={source.path}>
            <a href={source.href}>
              <span><strong>{source.label}</strong><code>{source.path}</code></span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
