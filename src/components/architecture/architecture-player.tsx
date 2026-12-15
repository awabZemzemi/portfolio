import { ArchitectureMap } from "./architecture-map";
import { ArchitectureMotion } from "./architecture-motion";
import { flows, lines, type Diagram } from "./model";
import "./architecture.css";

export function ArchitecturePlayer({ diagram }: { diagram: Diagram }) {
  const Heading = diagram.heading;
  const legend = Array.from(new Set(diagram.edges.map(edge => edge.flow)));
  const numbered = diagram.edges.filter(edge => edge.step).sort((a, b) => a.step! - b.step!);
  return (
    <figure className="architecture-player" data-surface="dark" aria-labelledby={`${diagram.id}-title`}>
      {/* The caption is the single text description: the drawings below are hidden from assistive technology. */}
      <figcaption>
        <p className="architecture-caption mono-label">Conceptual flow</p>
        <Heading id={`${diagram.id}-title`}>{diagram.title}</Heading>
        <p className="architecture-description">{diagram.description}</p>
        <ul className="architecture-legend" aria-label="Connection types" role="list">
          {legend.map(key => {
            const { color, label, line } = flows[key];
            const { dash, width } = lines[line];
            return (
              <li key={key}>
                <svg viewBox="0 0 44 10" width="44" height="10" aria-hidden="true" focusable="false">
                  <path d="M1 5H35" fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap={line === "dotted" ? "round" : undefined} />
                  <path d="M35 1 43 5 35 9Z" fill={color} />
                </svg>
                {label}
              </li>
            );
          })}
        </ul>
        {numbered.length > 0 && (
          <ol className="architecture-sequence" aria-label="Numbered steps on the diagram" role="list">
            {numbered.map(edge => (
              <li key={edge.id}><span className="architecture-sequence-step" style={{ background: flows[edge.flow].color }}>{edge.step}</span>{edge.label}</li>
            ))}
          </ol>
        )}
        <div className="sr-only">
          <p>Conceptual execution sequence</p>
          <ol>{diagram.steps.map(step => <li key={step.label}>{step.label}</li>)}</ol>
        </div>
      </figcaption>
      <ArchitectureMotion steps={diagram.steps}><ArchitectureMap diagram={diagram} /></ArchitectureMotion>
    </figure>
  );
}
