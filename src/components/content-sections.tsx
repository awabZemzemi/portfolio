import Link from "next/link";
import { ArrowRight, Download, ExternalLink, Mail } from "lucide-react";
import { type Experience, type Project, links, profile } from "@/config/portfolio";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { PieceIcon, pieceNames } from "./piece-icon";
import { ProjectDiagram } from "./project-diagram";
import "./project-board.css";

function SectionHeading({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="section-heading">
      <PieceIcon piece="rook" />
      <span>{children}</span>
    </h2>
  );
}

export function About() {
  return (
    <section id="about" data-nav-section aria-labelledby="about-title" className="section-row">
      <div><p className="section-kicker mono-label">Style of play</p><SectionHeading id="about-title">Engineering interests</SectionHeading></div>
      <div className="section-copy space-y-4">{profile.about.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
    </section>
  );
}

export function ProjectBoard({ items }: { items: readonly Project[] }) {
  if (!items.length) return null;
  return (
    <section id="projects" data-nav-section aria-labelledby="projects-title" className="content-section">
      <p className="section-kicker mono-label">Middlegame · Case studies</p>
      <SectionHeading id="projects-title">Selected projects</SectionHeading>
      <ul className="project-board" role="list">{items.map((item, index) => {
        const internal = item.url.startsWith("/") && !item.url.startsWith("//");
        const ProjectLink = internal ? Link : "a";
        const Icon = internal ? ArrowRight : ExternalLink;
        const titleId = `project-title-${item.id}`;
        const actionId = `project-action-${item.id}`;
        // Tones alternate per card and per section, so the grid still reads as a checkerboard.
        const [body, preview] = index % 2 ? ["sand", "green"] as const : ["green", "sand"] as const;

        return (
          <li key={item.id} className={`project-card tone-${body}`} data-surface="dark">
            <ProjectDiagram projectId={item.id} preview={item.preview} tone={preview} />
            <p className="project-category mono-label">
              <span className="piece-tip"><PieceIcon piece={item.piece} /><span className="piece-tip-text">{pieceNames[item.piece]}: {item.pieceNote}</span></span>
              {item.category}
            </p>
            <h3 id={titleId}>{item.title}</h3>
            <p className="project-description">{item.description}</p>
            <ul className="project-tech" role="list" aria-label="Technologies">
              {item.technologies.map(technology => <li key={technology}>{technology}</li>)}
            </ul>
            <div className="project-footer">
              <ProjectLink className="project-link" href={item.url} aria-labelledby={`${actionId} ${titleId}`}>
                <span id={actionId}>{internal ? "Read case study" : "View project"}</span><Icon size={18} aria-hidden="true" />
              </ProjectLink>
              {item.repository && (
                <a className="project-source" href={item.repository} aria-label="View source on GitHub" aria-describedby={titleId}>
                  <GitHubIcon size={20} />
                </a>
              )}
            </div>
          </li>
        );
      })}</ul>
    </section>
  );
}

function TimelineGroup({ title, items, numbered = false }: { title: string; items: Experience[]; numbered?: boolean }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="timeline-group-title mono-label">{title}</h3>
      {/* A scoresheet read from the latest move down: the newest entry carries the highest number. */}
      <ol className="timeline" reversed={numbered}>{items.map((item, index) => (
        <li key={item.id} data-latest={numbered && index === 0 ? "" : undefined}>
          {numbered && <span className="timeline-move" aria-hidden="true">{items.length - index}.</span>}
          <div className="timeline-header">
            <div>
              <h4>{item.organization}</h4>
              <p className="timeline-role">{item.role}</p>
            </div>
            <p className="timeline-meta"><span>{item.period}</span>{item.location && <span>{item.location}</span>}</p>
          </div>
          {item.highlights?.length ? (
            <ul className="timeline-highlights">{item.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
          ) : null}
          {item.technologies?.length ? <p className="timeline-technologies">{item.technologies.join(" · ")}</p> : null}
        </li>
      ))}</ol>
    </div>
  );
}

export function ExperienceTimeline({ jobs, studies }: { jobs: Experience[]; studies: Experience[] }) {
  if (!jobs.length && !studies.length) return null;
  return (
    <section id="experience" data-nav-section aria-labelledby="experience-title" className="section-row">
      <div><p className="section-kicker mono-label">Moves played</p><SectionHeading id="experience-title">{jobs.length ? "Experience" : "Education"}</SectionHeading></div>
      <div className="space-y-8">
        <TimelineGroup title="Professional experience" items={jobs} numbered />
        <TimelineGroup title="Education" items={studies} />
      </div>
    </section>
  );
}

export function Contact({ cv }: { cv?: string }) {
  const contacts = [
    { label: "Email", href: links.email && `mailto:${links.email}`, icon: Mail },
    { label: "GitHub", href: links.github, icon: GitHubIcon },
    { label: "LinkedIn", href: links.linkedin, icon: LinkedInIcon },
    { label: "Download CV", href: cv, icon: Download, download: true },
  ].filter(item => item.href);
  return (
    <section id="contact" data-nav-section aria-labelledby="contact-title" className="section-row">
      <div><p className="section-kicker mono-label">Endgame</p><SectionHeading id="contact-title">Let’s talk systems.</SectionHeading></div>
      <div className="space-y-5"><p className="section-copy">Working on an agent that needs a reliable backend? I’d love to hear about the engineering decisions behind it.</p>
      {contacts.length > 0 && <ul className="flex flex-wrap gap-3">{contacts.map(({ label, href, icon: Icon, download }) => <li key={label}><a className="button secondary" href={href} download={download}><Icon size={16} aria-hidden={true} />{label}</a></li>)}</ul>}</div>
    </section>
  );
}
