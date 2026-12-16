import Image from "next/image";
import portrait from "@/assets/awab-insat.png";
import { CopyEmail } from "./copy-email";
import Link from "next/link";
import { ArrowRight, ChessKing, Download, ExternalLink, Mail } from "lucide-react";
import { type Experience, type Project, links, profile } from "@/config/portfolio";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { PieceIcon, pieceNames } from "./piece-icon";
import { ProjectDiagram } from "./project-diagram";
import "./project-board.css";
import { ProjectDemo } from "./project-demo";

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
      <figure className="portrait">
        <Image src={portrait} alt="Awab Zemzemi in an INSAT hoodie" sizes="(max-width: 767px) 72vw, 340px" placeholder="blur" />
        <figcaption className="mono-label">Awab Zemzemi <span>INSAT · Tunis</span></figcaption>
      </figure>
      <div className="bio">
        <p className="section-kicker mono-label">Style of play</p>
        <SectionHeading id="about-title">About me</SectionHeading>
        {profile.about.map(paragraph => <p className="section-copy" key={paragraph}>{paragraph}</p>)}
        <h3 className="mono-label">Currently exploring</h3>
        <ul>{profile.exploring.map(topic => <li key={topic}>{topic}</li>)}</ul>
      </div>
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
        const [body, preview] = (index + Math.floor(index / 2)) % 2 ? ["sand", "green"] as const : ["green", "sand"] as const;

        return (
          <li key={item.id} className={`project-card tone-${body}`} data-surface="dark">
            <ProjectDiagram name={item.title} projectId={item.id} preview={item.preview} tone={preview} />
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
              <ProjectDemo id={item.id} compact />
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

function TimelineGroup({ title, items }: { title: string; items: Experience[] }) {
  if (!items.length) return null;
  return (
    <div className="timeline-group">
      <h3 className="timeline-group-title mono-label">{title}</h3>
      <ol className="timeline" role="list">
        {items.map(item => (
          <li key={item.id} id={item.id} data-current={item.current || undefined}>
            <div className="timeline-meta">
              <span>{item.period}</span>
              {item.location && <span>{item.location}</span>}
            </div>
            <span className="timeline-marker"><PieceIcon piece={item.marker} size={22} /></span>
            <div className="timeline-entry">
              <h4>{item.organization}{item.current && <span className="current-role">Current</span>}</h4>
              <p className="timeline-role">{item.role}</p>
              {item.result && <p className="timeline-result">{item.result}</p>}
              {item.highlights && <ul className="timeline-highlights">{item.highlights.map(line => <li key={line}>{line}</li>)}</ul>}
              {item.technologies && <ul className="timeline-technologies" role="list">{item.technologies.map(tech => <li key={tech}>{tech}</li>)}</ul>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ExperienceTimeline({ jobs, studies }: { jobs: Experience[]; studies: Experience[] }) {
  if (!jobs.length && !studies.length) return null;
  return (
    <section id="experience" data-nav-section aria-labelledby="experience-title" className="content-section">
      <p className="section-kicker mono-label">Moves played</p>
      <SectionHeading id="experience-title">{jobs.length ? "Experience" : "Education"}</SectionHeading>
      <TimelineGroup title="Professional experience" items={jobs} />
      <TimelineGroup title="Education" items={studies} />
    </section>
  );
}

export function Contact({ cv }: { cv?: string }) {
  return (
    <section id="contact" data-nav-section aria-labelledby="contact-title" className="contact-panel" data-surface="dark">
      <ChessKing className="endgame-king" strokeWidth={.8} aria-hidden="true" />
      <p className="section-kicker mono-label">Endgame · Contact</p>
      <h2 id="contact-title">Your move<span>.</span></h2>
      <p className="invitation">Looking for an AI engineering intern?</p>
      <p className="section-copy">I’m available for a final-year internship (PFE) starting in February 2027.</p>
      <div className="contact-actions">
        {links.email && <a className="button primary" href={`mailto:${links.email}`}><Mail size={17} />Get in touch</a>}
        {cv && <a className="button secondary" href={cv} download><Download size={16} />Download CV</a>}
        {links.linkedin && <a className="editorial-link" href={links.linkedin}><LinkedInIcon size={16} />LinkedIn</a>}
        {links.github && <a className="editorial-link" href={links.github}><GitHubIcon size={16} />GitHub</a>}
      </div>
      {links.email && <CopyEmail email={links.email} />}
    </section>
  );
}
