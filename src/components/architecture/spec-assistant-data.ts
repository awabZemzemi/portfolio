import type { Diagram } from "./model";

export const specIndexing: Diagram = {
  id: "spec-indexing",
  title: "Indexing the specifications",
  heading: "h3",
  description: "Structural extraction preserves paragraphs and table rows in clause order. Each passage keeps a stable ID with its specification, release, version and clause. Both indexes use the passage text with its headings and available table caption.",
  nodes: [
    { id: "docx", title: "3GPP DOCX", details: ["Two Release 18 editions"], kind: "client" },
    { id: "extract", title: "Structural extraction", details: ["Headings, paragraphs", "and tables"], kind: "service" },
    { id: "chunk", title: "Clause-aware chunks", details: ["Stable passage IDs", "and source metadata"], kind: "tool" },
    { id: "embed", title: "Voyage-4-large", details: ["1,024 dimensions"], kind: "service" },
    { id: "vector", title: "Qdrant", details: ["Vector index"], kind: "store", mark: "vector" },
    { id: "bm25", title: "BM25", details: ["Lexical index"], kind: "store", mark: "rows" },
  ],
  edges: [
    { id: "read", from: "docx", to: "extract", flow: "automation" },
    { id: "split", from: "extract", to: "chunk", flow: "automation" },
    { id: "embed", from: "chunk", to: "embed", flow: "automation" },
    { id: "write", from: "embed", to: "vector", flow: "automation" },
    { id: "tokenize", from: "chunk", to: "bm25", flow: "automation" },
  ],
  layouts: {
    wide: {
      size: [1120, 241],
      boxes: {
        docx: [22, 82, 179, 76], extract: [245, 82, 190, 76], chunk: [479, 82, 207, 76],
        embed: [750, 20, 150, 76], vector: [953, 20, 145, 76], bm25: [750, 144, 150, 76],
      },
    },
    medium: {
      size: [656, 306],
      boxes: {
        docx: [16, 21, 170, 74], extract: [225, 21, 188, 74], chunk: [452, 21, 188, 74],
        embed: [429, 125, 211, 69], vector: [429, 222, 211, 69], bm25: [165, 125, 190, 69],
      },
      axes: { tokenize: "vertical" },
      routes: { tokenize: { path: "M520 95 V110 H260 V125", x: 260, y: 110, anchor: "middle" } },
    },
    narrow: {
      size: [320, 495],
      boxes: {
        docx: [22, 14, 276, 64], extract: [22, 106, 276, 74], chunk: [22, 208, 276, 74],
        embed: [12, 323, 140, 62], vector: [12, 412, 140, 68], bm25: [168, 323, 140, 68],
      },
    },
  },
  steps: [
    { label: "Read the two Release 18 DOCX specifications and extract the document structure.", nodes: ["docx", "extract"], edges: ["read"], duration: 550,
      example: "Follow clause 4.2.7 of TS 23.501. Its heading identifies the reference points between 5G network functions." },
    { label: "Build clause-aware passages from paragraphs and tables and assign stable IDs.", nodes: ["extract", "chunk"], edges: ["split"], duration: 550,
      example: "The passage keeps the clause number and specification version, so a retrieved sentence can be traced to its source." },
    { label: "Embed passages using Voyage-4-large and build the BM25 lexical index from the passage representation.", nodes: ["chunk", "embed", "bm25"], edges: ["embed", "tokenize"], duration: 800, together: true,
      example: "“SMF” and “UPF” are useful literal matches for BM25. Dense search also handles paraphrases of “reference point”." },
    { label: "Store the 1,024-dimensional passage vectors in Qdrant.", nodes: ["embed", "vector"], edges: ["write"], duration: 550, signal: "vector",
      example: "The vector and keyword indexes share a passage ID, so both can return the same clause without creating duplicate citations." },
  ],
};

export const specAnswering: Diagram = {
  id: "spec-answering",
  title: "Retrieving evidence and answering",
  heading: "h3",
  description: "The hybrid path searches Qdrant and BM25, then fuses and reranks the candidates. For compound questions, the planner can add specification-specific searches while retaining searches across both documents.",
  nodes: [
    { id: "question", title: "User question", details: ["English or French"], kind: "client" },
    { id: "plan", title: "Soft query routing", details: ["Optional spec scope"], kind: "agent" },
    { id: "dense", title: "Qdrant", details: ["Voyage-4-lite", "Dense search"], kind: "store", mark: "vector" },
    { id: "lexical", title: "BM25", details: ["Lexical search"], kind: "store", mark: "rows" },
    { id: "fusion", title: "RRF fusion", details: ["k = 60", "Pool of 50"], kind: "tool" },
    { id: "rank", title: "Neural reranking", details: ["Voyage rerank-3", "Up to 10 passages"], kind: "service" },
    { id: "context", title: "Build context", details: ["2,400 tokens"], kind: "tool" },
    { id: "generate", title: "Gemini via Wiro", details: ["Structured JSON"], kind: "agent" },
    { id: "check", title: "Evidence handling", details: ["Validate citation IDs", "Preserve partial answers"], kind: "tool" },
    { id: "answer", title: "Cited answer", details: ["English or abstention"], kind: "client" },
  ],
  edges: [
    { id: "plan", from: "question", to: "plan", flow: "request" },
    { id: "dense", from: "plan", to: "dense", flow: "semantic" },
    { id: "lexical", from: "plan", to: "lexical", flow: "automation" },
    { id: "dense-hits", from: "dense", to: "fusion", flow: "semantic" },
    { id: "lexical-hits", from: "lexical", to: "fusion", flow: "automation" },
    { id: "rank", from: "fusion", to: "rank", flow: "request" },
    { id: "pack", from: "rank", to: "context", flow: "evidence" },
    { id: "prompt", from: "context", to: "generate", flow: "evidence" },
    { id: "check", from: "generate", to: "check", flow: "response" },
    { id: "return", from: "check", to: "answer", flow: "response" },
  ],
  layouts: {
    wide: {
      size: [1120, 320],
      boxes: {
        question: [18, 71, 145, 76], plan: [201, 71, 177, 76], dense: [424, 14, 154, 86], lexical: [424, 120, 154, 76],
        fusion: [624, 71, 133, 76], rank: [798, 71, 158, 76], context: [978, 71, 124, 76],
        generate: [940, 230, 162, 76], check: [696, 230, 188, 76], answer: [490, 230, 151, 76],
      },
    },
    medium: {
      size: [656, 461],
      boxes: {
        question: [12, 79, 128, 72], plan: [168, 79, 168, 72], dense: [365, 20, 145, 84], lexical: [365, 132, 145, 78],
        fusion: [539, 79, 105, 72], rank: [460, 244, 184, 76], context: [244, 244, 180, 76],
        generate: [12, 244, 193, 76], check: [12, 372, 193, 76], answer: [244, 372, 180, 76],
      },
    },
    narrow: {
      size: [320, 843],
      boxes: {
        question: [22, 14, 276, 62], plan: [22, 100, 276, 62], dense: [12, 192, 140, 82], lexical: [168, 192, 140, 82],
        fusion: [22, 304, 276, 73], rank: [22, 401, 276, 73], context: [22, 498, 276, 62],
        generate: [22, 584, 276, 62], check: [22, 670, 276, 73], answer: [22, 767, 276, 62],
      },
      routes: {
        dense: { path: "M117 162 V177 H82 V192", x: 82, y: 177, anchor: "middle" },
        lexical: { path: "M203 162 V177 H238 V192", x: 238, y: 177, anchor: "middle" },
        "dense-hits": { path: "M82 274 V289 H117 V304", x: 82, y: 289, anchor: "middle" },
        "lexical-hits": { path: "M238 274 V289 H203 V304", x: 238, y: 289, anchor: "middle" },
      },
    },
  },
  steps: [
    { label: "Accept English or French questions and plan focused searches for compound questions when applicable.", nodes: ["question", "plan"], edges: ["plan"], duration: 520,
      example: "Benchmark A01 asks which reference points connect SMF to UPF, and UPF to a data network." },
    { label: "Use Voyage-4-lite to search Qdrant by meaning and use BM25 to search by terms.", nodes: ["plan", "dense", "lexical"], edges: ["dense", "lexical"], duration: 850, together: true,
      example: "The benchmark searched both specifications. BM25 rewards exact acronyms while vector search looks for similar meaning." },
    { label: "Combine dense and lexical rankings with Reciprocal Rank Fusion at k = 60.", nodes: ["dense", "lexical", "fusion"], edges: ["dense-hits", "lexical-hits"], duration: 750, together: true,
      example: "Rank fusion combines positions from both searches, so incompatible raw scores can still contribute to one shortlist." },
    { label: "Voyage rerank-3 scores the candidate passages and retains up to ten results.", nodes: ["fusion", "rank"], edges: ["rank"], duration: 550,
      example: "The reranker evaluates each candidate against the full question. Clause 4.2.7 contains both requested connections." },
    { label: "Pack whole passages within 2,400 tokens and pass the selected evidence to Gemini through Wiro.", nodes: ["rank", "context", "generate"], edges: ["pack", "prompt"], duration: 900, signal: "passages",
      example: "The saved A01 run sent six sources in 2,278 context tokens. Clause 4.2.7 was tagged S1." },
    { label: "Validate the source identifiers and return a cited answer, flag a partial answer or abstain.", nodes: ["generate", "check", "answer"], edges: ["check", "return"], duration: 900,
      example: "The saved answer cites S1 for both N4 (SMF to UPF) and N6 (UPF to data network). The citation opens the original clause." },
  ],
};
