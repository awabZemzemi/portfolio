import type { Metadata } from "next";
import { KnowledgeEvidence } from "@/components/knowledge-evidence";
import { StudyDecisions, StudyOverview, StudyPager, StudySources } from "@/components/study-overview";
import { StudyToc } from "@/components/study-toc";
import { KnowledgeGraph } from "@/components/knowledge-graph";
import { KnowledgeWorkflows, RetrievalComparison } from "@/components/knowledge-workflows";
import { Navigation } from "@/components/navigation";
import { ProjectScreenshot } from "@/components/project-screenshot";
import { SiteFooter } from "@/components/site-footer";
import { siteOrigin } from "@/config/site";
import { education, experience, profile } from "@/config/portfolio";
import { secondBrain as project } from "@/config/second-brain";
import "../study.css";
import "./knowledge.css";

const title = `${project.title} — ${profile.name}`;
export const metadata: Metadata = {
  title, description: project.description,
  alternates: siteOrigin ? { canonical: project.url } : undefined,
  openGraph: { title, description: project.description, type: "article", url: siteOrigin ? project.url : undefined },
  twitter: { card: "summary_large_image", title, description: project.description },
};

export default function SecondBrainStudy() {
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Navigation hasProjects hasExperience={Boolean(experience.length || education.length)} projectPage />
    <main id="main" className="shell study knowledge-study" tabIndex={-1}>
      <StudyToc />
      <StudyOverview projectId={project.id}
        summary={project.summary}
        title="Second Brain"
        category={project.category}
        objective={project.description}
        objectiveLabel="Project purpose"
        technologies={project.technologies}
        contribution={project.contribution}
        repository={project.repository}
        stats={[
          { value: "2 paths", label: "Retrieval", detail: "ChromaDB semantics and Neo4j relationships" },
          { value: "3 stores", label: "Persistence", detail: "PostgreSQL, ChromaDB, Neo4j" },
          { value: "31 cases", label: "Evaluation scope", detail: "LangSmith LLM judge" },
        ]}
      />
      <section className="section-row knowledge-workspace" aria-labelledby="knowledge-workspace-title">
        <div>
          <p className="section-kicker mono-label">Notes workspace</p>
          <h2 id="knowledge-workspace-title">Finding the reason behind a decision</h2>
          <p className="section-copy">One note records a decision to use Neo4j. Another explains why the team needed to trace dependencies across projects. How can someone asking about the decision find both notes?</p>
          <p className="section-copy">Second Brain searches for similar wording and follows links between entities. The assistant can use both sets of results to answer a question.</p>
        </div>
        <figure>
          <ProjectScreenshot shot={project.workspace} />
          <figcaption>The React editor shows a draft research question alongside six sample notes grouped by type.</figcaption>
        </figure>
      </section>
      <KnowledgeWorkflows />
      <KnowledgeEvidence />
      <section className="section-row knowledge-example" aria-labelledby="knowledge-graph-title">
        <div>
          <p className="section-kicker mono-label">Neo4j Browser</p>
          <h2 id="knowledge-graph-title">How the graph connects notes</h2>
          <p className="section-copy">The vector database note (<code>tech-002</code>) and the debugging note (<code>tech-004</code>) share the <strong>RAG</strong> tag. Follow the references from the evaluation note (<code>tech-008</code>) through the LangGraph note (<code>tech-005</code>) to reach that same debugging note.</p>
          <p className="section-copy">The sample dataset links notes through tags and references. The app also extracts entities from new notes and records relationships between them.</p>
          <KnowledgeGraph />
        </div>
        <figure className="knowledge-capture">
          <ProjectScreenshot shot={project.graph} />
          <figcaption>Four sample notes in purple, seven tags in yellow. The arrows show eight tag assignments and five references between notes.</figcaption>
        </figure>
      </section>
      <section className="content-section">
        <p className="section-kicker mono-label">Agentic retrieval</p>
        <h2>Two ways to find context</h2>
        <RetrievalComparison />
        <p className="section-copy knowledge-mcp-note">In VersionE, LangGraph calls the Python vector and graph search functions directly. A separate <code>awab</code> branch contains MCP server prototypes and a client notebook; they are outside this runtime path.</p>
      </section>
      <StudyDecisions items={project.decisions} />
      <section id="evaluation" className="section-row">
        <div><p className="section-kicker mono-label">Evaluation</p><h2>Reviewing answers with LangSmith</h2></div>
        <div className="eval-body"><p className="section-copy">The VersionE dataset seed defines 31 question–answer cases drawn from the notes: factual lookups, questions that combine notes, reasoning tasks, and questions the notes cannot answer.</p>
          <ol className="evaluation-flow">
            <li>The dataset supplies a question and reference answer.</li>
            <li>The LangGraph application generates an answer.</li>
            <li>The judge receives the question, generated answer, and reference.</li>
            <li>The judge returns scores and a reason; LangSmith records the feedback.</li>
          </ol>
          <dl className="study-stack">{project.evaluation.map(([label,body]) => <div key={label}><dt>{label}</dt><dd>{body}</dd></div>)}</dl>
          <p className="section-copy">The judge prompt does not receive retrieved passages or the dataset’s source-note IDs. Its reference-based scores need human interpretation; the repository contains the evaluation method, not a published aggregate result.</p>
        </div>
      </section>
      <section className="section-row"><h2>Technology stack</h2>
        <dl className="study-stack">{project.stack.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </section>
      <StudySources sources={[...project.sources, ...project.mcpSources]} />
      <StudyPager current={project.id} />
    </main>
    <SiteFooter />
  </>;
}
