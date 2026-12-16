"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import cases from "@/config/3gpp-retrieval.json";

const groups = [
  ["A", "Architecture"],
  ["B", "NAS"],
  ["C", "Cross-specification"],
];

export function RetrievalComparison() {
  const [index, setIndex] = useState(() => cases.findIndex(item => item.id === "C03"));
  const { id, question, sections } = cases[index];

  return (
    <section className="section-row spec-comparison" aria-labelledby="spec-comparison-title">
      <div>
        <h2 id="spec-comparison-title">Which clauses made the top five?</h2>
        <p className="section-copy">The biggest gain came on questions that span both specifications. Average Recall@5 rose from 38.33% to 72.50% on those ten questions.</p>
        <p className="section-copy">I changed the embeddings, reranker and search scope together, and expanded the candidate pool from 20 to 50. The comparison measures their combined effect.</p>
      </div>
      <div className="spec-inspector">
        <div className="spec-controls">
          <label htmlFor="spec-case" className="mono-label">Saved question</label>
          <button className="button secondary" type="button" aria-label="Previous question" onClick={() => setIndex((index + cases.length - 1) % cases.length)}><ArrowLeft size={17} /></button>
          <select id="spec-case" value={index} onChange={event => setIndex(Number(event.target.value))}>
            {groups.map(([prefix, name]) => (
              <optgroup key={prefix} label={name}>
                {cases.map((item, i) => item.id.startsWith(prefix) && <option key={item.id} value={i}>{item.id}</option>)}
              </optgroup>
            ))}
          </select>
          <button className="button secondary" type="button" aria-label="Next question" onClick={() => setIndex((index + 1) % cases.length)}><ArrowRight size={17} /></button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <p className="spec-question">{question}</p>
          <table className="spec-table">
            <caption className="sr-only">Ranks of relevant clauses for {id} in each saved run</caption>
            <thead><tr><th scope="col">Relevant clause</th><th scope="col">BGE</th><th scope="col">Voyage</th></tr></thead>
            <tbody>
              {sections.map(({ clause, bge, voyage }) => (
                <tr key={clause}>
                  <th scope="row">{clause}</th>
                  <td>{bge ? `#${bge}` : "Miss"}</td>
                  <td>{voyage ? `#${voyage}` : "Miss"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="spec-rank-note">#1 is the first distinct section. A miss means the clause fell outside the top five or never appeared.</p>
        <p className="spec-outcomes">Across all 30 questions, Voyage found more relevant sections on 12, the same number on 16 and fewer on 2.</p>
      </div>
    </section>
  );
}
