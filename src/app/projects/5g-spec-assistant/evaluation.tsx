import { StudyReveal } from "@/components/study-reveal";
import { evaluationCategories, retrievalResults } from "@/config/5g-spec-assistant";

const metrics = [
  ["6,020", "Indexed passages", "Two Release 18 specifications"],
  ["75.83%", "Recall@5", "Judged relevant sections found"],
  ["0.9667", "MRR@5", "Rank of the first relevant section"],
  ["85%", "Correctness points", "Earlier run · 51 of 60 points"],
  ["3/3", "Outside-corpus controls", "Earlier run · human review"],
] as const;

export function KeyResults() {
  return (
    <section className="content-section spec-key-results" aria-labelledby="spec-results-title">
      <h2 id="spec-results-title">Key engineering results</h2>
      <dl className="spec-metrics">
        {metrics.map(([value, label, detail]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className="spec-metric-value">{value}</dd>
            <dd className="spec-metric-detail">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function CategoryChart() {
  return (
    <figure className="spec-category-chart" aria-labelledby="spec-category-title">
      <figcaption><h4 id="spec-category-title">Retrieval by category</h4></figcaption>
      <ul role="list">
        {evaluationCategories.map(({ name, recall, ndcg }) => (
          <li key={name}>
            <p>{name}</p>
            <dl>
              <div>
                <dt>Recall@5</dt>
                <dd><span className="spec-bar" aria-hidden="true"><i style={{ width: `${recall * 100}%` }} /></span>{(recall * 100).toFixed(2)}%</dd>
              </div>
              <div>
                <dt>nDCG@10</dt>
                <dd><span className="spec-bar spec-bar-gold" aria-hidden="true"><i style={{ width: `${ndcg * 100}%` }} /></span>{ndcg.toFixed(4)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function SpecEvaluation() {
  return (
    <section className="content-section spec-evaluation" aria-labelledby="spec-evaluation-title">
      <h2 id="spec-evaluation-title">Evaluation</h2>
      <p className="section-copy spec-intro">Frozen benchmark v1.0 contains 33 questions. Thirty are answerable across architecture, NAS and cross-specification cases, with 10 in each category. Three outside-corpus questions test whether the system abstains when neither document provides the answer.</p>

      <section className="spec-eval-section" aria-labelledby="spec-retrieval-title">
        <h3 id="spec-retrieval-title">Retrieval benchmark</h3>
        <p className="mono-label spec-run">Saved run · December 7, 2026 · Soft routing</p>
        <p className="section-copy">The run searched both specifications with soft planning for compound questions, a 50-passage candidate pool and up to 10 reranked passages. The separate whole-question automatic routing option was off. The metrics average per-question scores over the 30 answerable cases. The benchmark counts distinct judged sections after collapsing passages from the same section.</p>
        <StudyReveal className="spec-retrieval-results">
          <table className="spec-table">
            <caption className="sr-only">Overall retrieval results for benchmark v1.0</caption>
            <thead><tr><th scope="col">Metric</th><th scope="col">What it measures</th><th scope="col">Result</th></tr></thead>
            <tbody>
              {retrievalResults.map(([label, value, detail]) => (
                <tr key={label}><th scope="row">{label}</th><td>{detail}</td><td>{value}</td></tr>
              ))}
            </tbody>
          </table>
          <CategoryChart />
        </StudyReveal>
      </section>

      <section className="spec-eval-section" aria-labelledby="spec-review-title">
        <h3 id="spec-review-title">Human-reviewed answers</h3>
        <p className="mono-label spec-run">Earlier saved run · December 7, 2026 · Voyage hybrid 50/10</p>
        <p className="section-copy">A human reviewer assessed correctness and completeness against the expected answer points. Each answer earned 0 for incorrect, 1 for partially correct, or 2 for correct and sufficiently complete. The 85% score is the share of available correctness points awarded on these 30 questions.</p>
        <div className="spec-review-results">
          <dl className="study-stack">
            <div><dt>Correctness points</dt><dd>51/60 (85%)</dd></div>
            <div><dt>Fully correct</dt><dd>22/30</dd></div>
            <div><dt>Partially correct</dt><dd>7/30</dd></div>
            <div><dt>Incorrect</dt><dd>1/30</dd></div>
            <div><dt>Outside-corpus abstention</dt><dd>3/3 passed</dd></div>
          </dl>
          <table className="spec-table spec-review-table">
            <caption className="sr-only">Human-reviewed correctness points by category</caption>
            <thead><tr><th scope="col">Category</th><th scope="col">Points</th></tr></thead>
            <tbody>
              {evaluationCategories.map(({ name, correctness }) => (
                <tr key={name}><th scope="row">{name}</th><td>{correctness}/20</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="section-copy spec-benchmark-note">The human scores apply to the earlier saved answers. Later targeted replays and regression tests checked selected citation-validation and partial-answer changes. A full benchmark rerun and human review covering every subsequent change is still pending.</p>
      </section>
    </section>
  );
}
