import type { ProjectPreview } from "./portfolio";

const repository = "https://github.com/awabZemzemi/3gpp_rag_sysytem";

export const specAssistant = {
  id: "5g-spec-assistant",
  url: "/projects/5g-spec-assistant",
  title: "5G Spec Assistant",
  subtitle: "Advanced RAG & Information Retrieval for 3GPP Release 18",
  description: "An evidence-grounded RAG system for 3GPP Release 18, combining hybrid retrieval, neural reranking and clause-level citations, evaluated on a frozen technical benchmark.",
  repository,
  summary: {
    problem: "3GPP specifications are long, hierarchically organized documents. A verifiable answer needs a route back to each clause it uses.",
    result: "75.83% Recall@5 and 0.9667 MRR@5 on the frozen benchmark. Human-reviewed correctness: 51 of 60 points, with 3/3 outside-corpus controls passed.",
  },
  tags: ["RAG", "Information Retrieval", "LLM Evaluation", "Telecommunications"],
  preview: {
    kind: "flow",
    title: "From query to cited answer",
    nodes: [
      { title: "Hybrid search", detail: "Voyage embeddings + BM25" },
      { title: "RRF fusion", detail: "Merge candidate ranks" },
      { title: "Neural reranking", detail: "Voyage rerank-3" },
      { title: "Grounded answer", detail: "Gemini + clause citations" },
    ],
  } satisfies ProjectPreview,
  stack: ["React", "TypeScript", "FastAPI", "Python CLI", "Qdrant", "BM25", "Voyage AI", "Wiro", "Gemini"],
  sources: [
    { label: "Architecture and saved results", path: "README.md", href: `${repository}/blob/main/README.md#benchmark-results` },
    { label: "Frozen questions and relevance judgments", path: "evaluation/dataset/", href: `${repository}/tree/main/evaluation/dataset` },
    { label: "Retrieval diagnostic and evidence traces", path: "docs/rag-diagnostic-report.html", href: `${repository}/blob/main/docs/rag-diagnostic-report.html` },
    { label: "Compound-query planning", path: "src/retrieval/query_plan.py", href: `${repository}/blob/main/src/retrieval/query_plan.py` },
    { label: "Citation repair and partial-answer tests", path: "tests/test_generation.py", href: `${repository}/blob/main/tests/test_generation.py` },
  ],
};

export const retrievalResults = [
  ["Candidate Recall@50", "87.50%", "Share of judged relevant sections in the candidate pool before reranking."],
  ["Recall@3", "70.00%", "Share of judged relevant sections found in the first three ranks."],
  ["Recall@5", "75.83%", "Share of judged relevant sections found in the first five ranks."],
  ["Recall@10", "77.78%", "Share of judged relevant sections found in the first ten ranks."],
  ["MRR@5", "0.9667", "Mean reciprocal rank of the first relevant section within five ranks. A first-place hit scores 1."],
  ["nDCG@5", "0.8706", "Ranking quality within five ranks, rewarding highly relevant sections near the top."],
  ["nDCG@10", "0.8816", "The same graded ranking measure at ten ranks, normalized against the ideal ranking."],
  ["Precision@5", "32.00%", "Share of the first five ranks occupied by judged relevant sections."],
] as const;

export const evaluationCategories = [
  { name: "TS 23.501", recall: 0.8, ndcg: 0.8638, correctness: 18 },
  { name: "TS 24.501", recall: 0.75, ndcg: 0.8671, correctness: 20 },
  { name: "Cross-specification", recall: 0.725, ndcg: 0.9139, correctness: 13 },
] as const;
