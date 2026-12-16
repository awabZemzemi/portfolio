import type { ProjectPreview } from "@/config/portfolio";
import { KnowledgeGraphDiagram } from "./knowledge-graph";
import { ProjectScreenshot } from "./project-screenshot";

export function ProjectDiagram({ projectId, preview, tone = "sand" }: { projectId: string; preview: ProjectPreview; tone?: "sand" | "green" }) {
  return (
    <figure className={`project-preview tone-${tone}`}>
      <figcaption className="mono-label">{preview.title}</figcaption>
      {preview.kind === "screenshot" ? (
        <ProjectScreenshot shot={preview} compact />
      ) : preview.kind === "flow" ? (
        <ol className="project-flow" role="list">
          {preview.nodes.map(({ title, detail }, index) => (
            <li key={title} className="project-flow-node">
              <span className="project-flow-marker" aria-hidden="true">{index + 1}</span>
              <strong>{title}</strong>
              <span className="project-flow-detail">{detail}</span>
            </li>
          ))}
        </ol>
      ) : (
        <KnowledgeGraphDiagram markerId={`project-graph-${projectId}`} compact />
      )}
    </figure>
  );
}
