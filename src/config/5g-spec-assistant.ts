import type { ProjectPreview } from "./portfolio";

const repository = "https://github.com/awabZemzemi/3gpp_rag_sysytem";

const revision = "c341da6b05a73a2bbffa959273cbcd81470f44bc";

export const specAssistant = {
  id: "5g-spec-assistant",
  url: "/projects/5g-spec-assistant",
  title: "5G Spec Assistant",
  category: "3GPP RAG System · Release 18",
  subtitle: "From a 5G question to the exact clause",
  description: "Searches 6,020 passages across two 3GPP specifications and cites the clauses behind each answer. Recall@5 rose from 57.78% to 75.83% across 30 questions.",
  repository,
  summary: {
    problem: "One 5G question can require a network rule from one specification and a message field from another. Searching only one document can miss half the answer.",
    result: "On 30 questions, the top five results covered 75.83% of relevant sections on average, up from 57.78% with the BGE baseline. Cross-specification questions saw the largest gain.",
  },
  tags: ["RAG", "Information Retrieval", "LLM Evaluation", "Telecommunications"],
  workspace: {
    kind: "screenshot",
    title: "5G Spec Assistant",
    src: "/3gpp-assistant.png",
    width: 1128,
    height: 1095,
    alt: "5G Spec Assistant chat with suggested questions about registration, timers and network functions.",
  } satisfies ProjectPreview,
  dashboard: {
    kind: "screenshot",
    title: "Evaluation dashboard · BGE baseline",
    src: "/3gpp-evaluation.png",
    width: 1815,
    height: 1185,
    alt: "BGE baseline dashboard showing 38 of 60 correctness points, 14 fully correct answers and three successful abstentions.",
  } satisfies ProjectPreview,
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
    { label: "Architecture and saved results", path: "README.md", href: `${repository}/blob/${revision}/README.md#benchmark-results` },
    { label: "Frozen questions and relevance judgments", path: "evaluation/dataset/", href: `${repository}/tree/${revision}/evaluation/dataset` },
    { label: "BGE baseline results", path: "evaluation/results-kaggle/comparison.csv", href: `${repository}/blob/${revision}/evaluation/results-kaggle/comparison.csv` },
    { label: "Section ranking and scoring", path: "evaluation/benchmark_metrics.py", href: `${repository}/blob/${revision}/evaluation/benchmark_metrics.py` },
    { label: "Retrieval diagnostic and evidence traces", path: "docs/rag-diagnostic-report.html", href: `${repository}/blob/${revision}/docs/rag-diagnostic-report.html` },
    { label: "Compound-query planning", path: "src/retrieval/query_plan.py", href: `${repository}/blob/${revision}/src/retrieval/query_plan.py` },
    { label: "Citation repair and partial-answer tests", path: "tests/test_generation.py", href: `${repository}/blob/${revision}/tests/test_generation.py` },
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
