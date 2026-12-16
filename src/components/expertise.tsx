import {
  siApachekafka, siDocker, siFastapi, siFlask, siJenkins, siKubernetes,
  siLanggraph, siMlflow, siNeo4j, siPostgresql, siPython, siPytorch,
  siQdrant, siScikitlearn, siTerraform, siPandas,
} from "simple-icons";
import { PieceIcon } from "./piece-icon";

const groups = [
  { piece: "queen", title: "AI engineering", detail: "Agents, retrieval and knowledge graphs", tools: [siLanggraph, siNeo4j, siQdrant, siPytorch] },
  { piece: "rook", title: "Infrastructure", detail: "Containers, provisioning and delivery", tools: [siKubernetes, siDocker, siTerraform, siJenkins] },
  { piece: "knight", title: "Backend", detail: "Python services, APIs and data storage", tools: [siPython, siFastapi, siFlask, siPostgresql] },
  { piece: "bishop", title: "MLOps", detail: "Model tracking and event processing", tools: [siMlflow, siApachekafka, siScikitlearn, siPandas] },
] as const;

export function Expertise() {
  return (
    <section id="expertise" data-nav-section className="content-section" aria-labelledby="expertise-title">
      <p className="section-kicker mono-label">Tools and methods</p>
      <h2 id="expertise-title" className="section-heading"><PieceIcon piece="knight" />Technical expertise</h2>
      <div className="expertise-grid">
        {groups.map(group => (
          <div key={group.title}>
            <h3><PieceIcon piece={group.piece} size={24} />{group.title}</h3>
            <p>{group.detail}</p>
            <ul role="list">
              {group.tools.map(tool => (
                <li key={tool.slug}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d={tool.path} /></svg>
                  {tool.title}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
