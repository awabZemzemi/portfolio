import { StudyReveal } from "./study-reveal";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { GitHubIcon } from "./icons";

type Source = { label: string; path: string; href: string };

export type StudyStat = { value: string; label: string; detail?: string };

/** The short answers a reader wants first. Every sentence is taken from the case study below. */
export type StudySummary = { problem: string; result: string };

/** Renders {{TODO: …}} markers so that a missing figure stays visible instead of being guessed. */
function WithPlaceholders({ text }: { text: string }) {
  return text.split(/(\{\{TODO:[^}]*\}\})/).map((part, index) => (
    part.startsWith("{{TODO:") ? <span key={index} className="study-placeholder">{part}</span> : part
  ));
}

const repositoryName = (href: string) => new URL(href).pathname.split("/").filter(Boolean).slice(0, 2).join("/");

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

export function StudyOverview({ title, subtitle, category, objective, objectiveLabel, status, technologies, technologiesLabel = "Key technologies", contribution, repository, repositories, preview, stats, summary, children }: {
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
  summary: StudySummary;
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
      <div className="study-overview-grid" data-preview={preview ? "" : undefined}>
        <div>
          {subtitle && <p className="study-subtitle">{subtitle}</p>}
          {objectiveLabel && <p className="mono-label section-kicker study-objective-label">{objectiveLabel}</p>}
          <p className="study-objective">{objective}</p>
          <ul className="study-technologies" role="list" aria-label={technologiesLabel}>
            {technologies.map(technology => <li key={technology}>{technology}</li>)}
          </ul>
        </div>
        {preview && <div>{preview}</div>}
      </div>
      <aside className="study-tldr" aria-labelledby="study-tldr-title">
        <p id="study-tldr-title" className="study-tldr-title mono-label">TL;DR</p>
        <dl>
          <div><dt>Problem</dt><dd>{summary.problem}</dd></div>
          <div><dt>What I built</dt><dd>{contribution}</dd></div>
          <div><dt>Result</dt><dd><WithPlaceholders text={summary.result} /></dd></div>
          <div className="study-tldr-repo">
            <dt>Repo</dt>
            <dd>{sources.map(({ label, href }) => (
              <a key={href} href={href}>
                <GitHubIcon size={15} />{repositories?.length ? `${label} · ` : ""}{repositoryName(href)}
              </a>
            ))}</dd>
          </div>
        </dl>
      </aside>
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
