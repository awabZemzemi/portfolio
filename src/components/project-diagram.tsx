import { Diagnostics, TransactionStream } from "./engineering-previews";
import { Gallery, Replay } from "./preview-controls";
import type { ProjectPreview } from "@/config/portfolio";
import { KnowledgeGraphDiagram } from "./knowledge-graph";
import { ProjectScreenshot } from "./project-screenshot";

export function ProjectDiagram({ projectId, name, preview, tone = "sand" }: { projectId: string; name?: string; preview: ProjectPreview; tone?: "sand" | "green" }) {
  if (preview.kind === "diagnostics" || preview.kind === "stream" || preview.kind === "gallery") {
    return (
      <div className={`project-preview project-showcase tone-${tone}`}>
        {preview.kind === "gallery" ? (
          <Gallery slides={preview.slides} name={name ?? projectId} />
        ) : (
          <Replay title={preview.title}>
            {preview.kind === "diagnostics" ? <Diagnostics /> : <TransactionStream />}
          </Replay>
        )}
      </div>
    );
  }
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
