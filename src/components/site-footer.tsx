import { Download, Mail } from "lucide-react";
import { links } from "@/config/portfolio";
import { cvPath } from "@/lib/cv";
import { GitHubIcon, LinkedInIcon } from "./icons";

/** Closing line, the four ways to reach me, and a way back up. Shared by every page. */
export function SiteFooter() {
  const cv = cvPath();
  const items = [
    { label: "GitHub", href: links.github, icon: <GitHubIcon size={16} /> },
    { label: "LinkedIn", href: links.linkedin, icon: <LinkedInIcon size={15} /> },
    { label: "Email", href: links.email && `mailto:${links.email}`, icon: <Mail size={16} aria-hidden="true" /> },
    { label: "CV", href: cv, icon: <Download size={16} aria-hidden="true" />, download: true },
  ].filter(item => item.href);
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <p className="footer-sign">Thanks for the game.</p>
        <ul className="footer-links" role="list">
          {items.map(({ label, href, icon, download }) => <li key={label}><a href={href} download={download}>{icon}{label}</a></li>)}
        </ul>
        <a className="footer-top" href="#main">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  );
}
