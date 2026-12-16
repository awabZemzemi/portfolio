import type { Metadata } from "next";
import { ArchitecturePlayer } from "@/components/architecture/architecture-player";
import { specAnswering, specIndexing } from "@/components/architecture/spec-assistant-data";
import { Navigation } from "@/components/navigation";
import { SiteFooter } from "@/components/site-footer";
import { ProjectScreenshot } from "@/components/project-screenshot";
import { ProjectDiagram } from "@/components/project-diagram";
import { StudyOverview, StudyPager, StudySources } from "@/components/study-overview";
import { StudyToc } from "@/components/study-toc";
import { StudyReveal } from "@/components/study-reveal";
import { specAssistant as project } from "@/config/5g-spec-assistant";
import { education, experience, profile } from "@/config/portfolio";
import { siteOrigin } from "@/config/site";
import { RetrievalComparison } from "./retrieval-comparison";
import { KeyResults, SpecEvaluation } from "./evaluation";
import "@/components/project-board.css";
import "../study.css";
import "./spec-assistant.css";

const title = `${project.title} · 3GPP RAG System — ${profile.name}`;
export const metadata: Metadata = {
  title,
  description: project.description,
  alternates: siteOrigin ? { canonical: project.url } : undefined,
  openGraph: { title, description: project.description, type: "article", url: siteOrigin ? project.url : undefined },
  twitter: { card: "summary_large_image", title, description: project.description },
};

export default function SpecAssistantStudy() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navigation hasProjects hasExperience={Boolean(experience.length || education.length)} projectPage />
      <main id="main" className="shell study spec-study" tabIndex={-1}>
        <StudyToc />
        <StudyOverview projectId={project.id}
          summary={project.summary}
          title={project.title}
          subtitle={project.subtitle}
          category={project.category}
          objective="Ask a 3GPP Release 18 question in English or French. The system searches by meaning and exact terminology, reranks the evidence, and answers in English with citations you can trace to the clause."
          technologies={project.tags}
          technologiesLabel="Project topics"
          contribution="I built a parser that keeps tables and clause IDs together, combined keyword and vector search, and traced which passages reached the model after reranking."
          repository={project.repository}
          preview={<div className="spec-hero-preview" data-surface="dark"><ProjectDiagram projectId={project.id} preview={project.preview} tone="green" /></div>}
        />

        <KeyResults />
        <RetrievalComparison />

        <section className="section-row" aria-labelledby="spec-problem-title">
          <h2 id="spec-problem-title">The engineering problem</h2>
          <div className="spec-copy">
            <p className="section-copy">3GPP specifications are long, hierarchically organized documents. A procedure may be explained in prose, while the mandatory information elements or exact field values live in a nearby table. Timer names, clause numbers and protocol identifiers need to survive both parsing and search.</p>
            <p className="section-copy">Some questions need evidence from both documents. An architectural rule can explain which network function acts, while a NAS clause supplies the exact message or field. A verifiable answer needs a route back to each clause it uses.</p>
          </div>
        </section>

        <section className="content-section spec-architecture" aria-labelledby="spec-architecture-title">
          <h2 id="spec-architecture-title">System architecture</h2>
          <dl className="study-stack spec-corpus" aria-label="Indexed specifications">
            <div><dt>TS 23.501 V18.12.0</dt><dd>5G System Architecture · 2,033 passages</dd></div>
            <div><dt>TS 24.501 V18.14.0</dt><dd>Non-Access Stratum (NAS) protocol · 3,987 passages</dd></div>
          </dl>
          <ArchitecturePlayer diagram={specIndexing} />
          <ArchitecturePlayer diagram={specAnswering} />
        </section>

        <section className="section-row" aria-labelledby="spec-engineering-title">
          <h2 id="spec-engineering-title">Retrieval engineering</h2>
          <StudyReveal className="study-decisions">
            <div>
              <h3>Meaning and exact terms</h3>
              <p>Voyage-4-large embeds documents and Voyage-4-lite embeds questions in the same 1,024-dimensional space. Qdrant can find related passages even when a question uses different wording. BM25 rewards exact matches for identifiers, acronyms and technical terms.</p>
            </div>
            <div>
              <h3>Fuse candidates, then rerank</h3>
              <p>Reciprocal Rank Fusion adds a contribution of <code>1 / (60 + rank)</code> from each ranked list, so dense and lexical matches can contribute without comparing their raw scores. Voyage rerank-3 then scores query–passage pairs over the smaller candidate pool. The saved run reranked up to 50 candidates and retained up to 10 passages.</p>
            </div>
            <div>
              <h3>Keep both specifications in scope</h3>
              <p>For compound questions, the planner can split the request into independent searches. A subquestion with confidence of at least 0.75 can add a search scoped to TS 23.501 or TS 24.501. Each subquestion and the original question also search both specifications. A low-confidence scope therefore leaves the search open to both, and an unusable plan falls back to the original question. The pipeline deduplicates passages and interleaves the reranked query results.</p>
            </div>
          </StudyReveal>
        </section>

        <section className="section-row" aria-labelledby="spec-generation-title">
          <div>
            <h2 id="spec-generation-title">Grounded generation</h2>
            <dl className="study-stack spec-generation-settings">
              <div><dt>Provider</dt><dd>Wiro</dd></div>
              <div><dt>Model</dt><dd><code>google/gemini-3-8-flash</code></dd></div>
              <div><dt>Evidence budget</dt><dd>2,400 tokens</dd></div>
              <div><dt>Output limit</dt><dd>512 tokens</dd></div>
            </dl>
          </div>
          <div className="spec-copy">
            <p className="section-copy">Gemini accepts English and French questions and returns structured JSON with an English answer. The prompt limits claims to the supplied passages. Inline IDs resolve to the edition, clause and stable passage ID. The validator checks that the IDs exist in the prompt and that answer paragraphs or list items carry citation markers. Human reviewers judge whether each passage supports the associated claim.</p>
            <p className="section-copy">When only part of a question is supported, the system can return the cited portion and flag the unresolved part. If the supplied evidence supports no answer, including for questions outside the indexed corpus, the system can abstain.</p>
            <figure className="spec-example">
              <figcaption className="mono-label">Saved benchmark example · A01</figcaption>
              <p>Which 5G reference points connect the SMF to the UPF and the UPF to a data network?</p>
              <blockquote>N4 is the reference point between the SMF and the UPF <a href="#spec-example-source" aria-label="Source S1, TS 23.501 clause 4.2.7">[S1]</a>. N6 is the reference point between the UPF and a Data Network <a href="#spec-example-source" aria-label="Source S1, TS 23.501 clause 4.2.7">[S1]</a>.</blockquote>
              <p className="spec-example-source" id="spec-example-source">S1 · TS 23.501 V18.12.0 §4.2.7, Reference points<code>ts-23.501-r18-v18.12.0-4.2.7-s1-c0001</code></p>
            </figure>
          </div>
        </section>

        <section className="section-row" aria-labelledby="spec-app-title">
          <h2 id="spec-app-title">Application and research tools</h2>
          <div className="spec-copy">
            <p className="section-copy">The React and TypeScript chat opens the supporting passage when a reader clicks a citation. Research Mode exposes retrieval strategy, specification scope, reranking settings and the returned evidence.</p>
            <p className="section-copy">FastAPI serves the Qdrant-backed retrieval and answer pipeline, and the Python CLI supports ingestion, indexing, search and answers. The evaluation dashboard reads bundled results and can display them without the backend running.</p>
            <figure className="spec-dashboard">
              <ProjectScreenshot shot={project.dashboard} />
              <figcaption>The dashboard shows the original BGE baseline. The Voyage runs below use the same 33 questions.</figcaption>
            </figure>
          </div>
        </section>

        <SpecEvaluation />

        <section className="section-row" aria-labelledby="spec-challenges-title">
          <h2 id="spec-challenges-title">Engineering challenges</h2>
          <StudyReveal className="study-decisions">
            <div>
              <h3>Cross-specification evidence can disappear early</h3>
              <p>In an earlier diagnostic run, a NAS-only route for C03 excluded an architecture clause needed to answer the question. The investigation traced missing references through candidate retrieval, fusion and reranking. Soft routing now keeps both specifications searchable, but a relevant clause can still fall below a cutoff.</p>
            </div>
            <div>
              <h3>Retrieved passages can miss the prompt</h3>
              <p>For C02, a mandatory NAS table row fell below the fusion cutoff, and the complementary AMF role passage would have taken the prompt to 2,459 tokens, above its 2,400-token budget. In C05, a large QoS table chunk was retrieved at rank one but could not fit in the prompt. Replaying the saved rankings exposed where the evidence was lost.</p>
            </div>
            <div>
              <h3>Citation checks can suppress supported answers</h3>
              <p>For A09, the answer was rejected for missing citations even though the prompt contained the relevant S-NSSAI definition. The current validator handles cited lists with an uncited introductory line and gives an invalid or uncited answer one repair attempt using the same evidence.</p>
            </div>
            <div>
              <h3>Keep the supported part</h3>
              <p>For C08, the reviewer found evidence for the concealed identifier and the device’s response, but support was missing for the core-network function in the saved context. Regression tests replay this pattern to check that the answer keeps the cited facts and reports the unresolved part separately.</p>
            </div>
          </StudyReveal>
        </section>

        <section className="section-row" aria-labelledby="spec-limitations-title">
          <h2 id="spec-limitations-title">Limitations</h2>
          <ul className="spec-limitations">
            <li>The corpus covers two specifications. Questions requiring other 3GPP documents are outside its scope.</li>
            <li>The DOCX parser extracts text and tables. Embedded diagrams and original page layouts fall outside its extraction scope.</li>
            <li>Relevant passages can be missed during retrieval or omitted when complementary evidence exceeds the context budget.</li>
            <li>Human evaluation covers 30 answerable questions and 3 abstention controls on a single frozen benchmark.</li>
          </ul>
        </section>

        <section className="section-row" aria-labelledby="spec-stack-title">
          <h2 id="spec-stack-title">Technology stack</h2>
          <ul className="study-technologies spec-stack" role="list">{project.stack.map(technology => <li key={technology}>{technology}</li>)}</ul>
        </section>

        <StudySources sources={project.sources} />
        <StudyPager current={project.id} />
      </main>
      <SiteFooter />
    </>
  );
}
