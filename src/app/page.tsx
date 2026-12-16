import { ArrowRight, Download, Mail } from "lucide-react";
import ChessGame from "@/components/chess/chess-game";
import { About, Contact, ExperienceTimeline, ProjectBoard } from "@/components/content-sections";
import { Expertise } from "@/components/expertise";
import { Impact } from "@/components/impact";
import { Navigation } from "@/components/navigation";
import { SiteFooter } from "@/components/site-footer";
import { education, experience, links, profile, projects } from "@/config/portfolio";
import { cvPath } from "@/lib/cv";

export default function Home() {
  const [firstName, ...surname] = profile.name.split(" ");
  const cv = cvPath();
  const hasBackground = experience.length + education.length > 0;
  const workTarget = projects.length ? "#projects" : hasBackground ? "#experience" : "#about";
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navigation hasProjects={projects.length > 0} hasExperience={hasBackground} />
      <main id="main" className="shell" tabIndex={-1}>
        <section id="home" data-nav-section aria-labelledby="hero-title" className="hero">
          <div className="board-texture" aria-hidden="true" />
          <div className="hero-content">
            <p className="hero-eyebrow mono-label"><span aria-hidden="true" />{profile.eyebrow}</p>
            <h1 id="hero-title">{firstName} <span>{surname.join(" ")}</span></h1>
            <p className="intro">{profile.introduction}</p>
            <p className="availability"><span className="availability-dot" aria-hidden="true" />{profile.availability}</p>
            <div className="hero-actions">
              {cv && <a className="button primary" href={cv} download><Download size={17} aria-hidden="true" />Download CV</a>}
              <a className="editorial-link" href={workTarget}>Selected work<ArrowRight size={17} aria-hidden="true" /></a>
              {links.email && <a className="editorial-link" href={`mailto:${links.email}`}>Email me<Mail size={16} aria-hidden="true" /></a>}
            </div>
          </div>
          <ChessGame cv={cv} email={links.email} />
        </section>
        <Impact />
        <ProjectBoard items={projects} />
        <Expertise />
        <ExperienceTimeline jobs={experience} studies={education} />
        <About />
        <Contact cv={cv} />
      </main>
      <SiteFooter />
    </>
  );
}
