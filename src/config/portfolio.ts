import { secondBrain } from "./second-brain";
import { aiops } from "./aiops";
import { sentinelml } from "./sentinelml";
import { specAssistant } from "./5g-spec-assistant";
import type { Piece } from "@/components/piece-icon";

export interface Project {
  id: string;
  title: string;
  description: string;
  url: string;
  /** Source repository, linked from the project card. */
  repository?: string;
  category: string;
  technologies: string[];
  /** The chess piece shown on the card, and the short note in its tooltip. */
  piece: Piece;
  pieceNote: string;
  preview: ProjectPreview;
}

type FlowNode = { title: string; detail: string };
export type Screenshot = { kind: "screenshot"; title: string; src: string; width: number; height: number; alt: string };
export type ProjectPreview =
  | { kind: "gallery"; slides: (Screenshot | { kind: "graph"; title: string })[] }
  | { kind: "diagnostics" | "stream"; title: string }
  | { kind: "flow"; title: string; nodes: [FlowNode, FlowNode, FlowNode, FlowNode] }
  | { kind: "knowledge-graph"; title: string }
  | Screenshot;

export interface Experience {
  id: string;
  role: string;
  organization: string;
  period: string;
  location?: string;
  marker: Piece;
  current?: boolean;
  result?: string;
  highlights?: string[];
  technologies?: string[];
}

interface PersonalLinks {
  email?: string;
  github?: string;
  linkedin?: string;
  /** File path relative to public/, beginning with a slash. */
  cv?: `/${string}.pdf`;
}

export const profile = {
  name: "Awab Zemzemi",
  eyebrow: "Opening · AI engineering · Software systems",
  availability: "Open to PFE internships · Feb 2027",
  introduction: "I’m a final-year engineering student at INSAT. I build AI agents, retrieval systems, and the Python services and infrastructure that run them.",
  about: [
    "At INSAT, I study networks and telecommunications. My favorite part of building AI systems is tracing a wrong answer back to the decision that caused it.",
    "When my 5G assistant misses a detail, I check which clauses the search engine found and which ones reached the model. At Bit&Books, I built similar checks into a pipeline that turns invoices into bookkeeping entries.",
  ],
  exploring: ["GraphRAG for risk and compliance", "Keeping Neo4j in sync with PostgreSQL", "Evaluating retrieval across 5G specifications"],
};

export const links: PersonalLinks = {
  email: "awab.zemzemi@insat.ucar.tn",
  github: "https://github.com/awabZemzemi",
  linkedin: "https://www.linkedin.com/in/zemzemi-awab-626370234/",
  cv: "/cv.pdf",
};

export const projects: Project[] = [
  {
    id: aiops.id,
    url: aiops.url,
    repository: aiops.repository,
    title: aiops.title,
    category: "Infrastructure diagnostics",
    description: "Investigates Kubernetes failures using LangGraph, restricted diagnostic tools, and namespace-scoped authorization.",
    technologies: ["LangGraph", "FastAPI", "Kubernetes", "RBAC"],
    piece: "rook",
    pieceNote: "guards the infrastructure",
    preview: { kind: "diagnostics", title: "Kubernetes investigation" },
  },
  {
    id: specAssistant.id,
    url: specAssistant.url,
    repository: specAssistant.repository,
    title: "3GPP RAG System",
    category: "Information retrieval · 5G",
    description: specAssistant.description,
    technologies: ["Voyage AI", "Qdrant", "BM25", "Gemini"],
    piece: "queen",
    pieceNote: "covers the whole board",
    preview: { kind: "gallery", slides: [specAssistant.workspace, specAssistant.dashboard] },
  },
  {
    id: secondBrain.id,
    url: secondBrain.url,
    repository: secondBrain.repository,
    title: "Second Brain",
    category: "Knowledge retrieval",
    description: "Combines semantic search and knowledge-graph relationships through LangGraph to answer questions across personal notes.",
    technologies: ["LangGraph", "Neo4j", "ChromaDB", "LangSmith"],
    piece: "knight",
    pieceNote: "connects ideas in non-linear jumps",
    preview: {
      kind: "gallery",
      slides: [
        { kind: "graph", title: "Explore the graph" },
        secondBrain.workspace, secondBrain.graph, secondBrain.welcome,
      ],
    },
  },
  {
    id: sentinelml.id,
    url: sentinelml.url,
    repository: sentinelml.repository,
    title: sentinelml.title,
    category: "MLOps · Streaming ML",
    description: "Pairs MLflow-tracked Isolation Forest training with Kafka transaction processing and a registry-backed inference worker.",
    technologies: ["Kafka", "Python", "MLflow", "Docker", "Jenkins"],
    piece: "bishop",
    pieceNote: "spots what moves on the diagonal",
    preview: { kind: "stream", title: "Transaction scoring" },
  },
];

export const experience: Experience[] = [
  {
    id: "vamisec",
    marker: "queen",
    organization: "VamiSec",
    role: "AI Engineer (Part-time)",
    current: true,
    period: "December 2026 – Present",
    highlights: [
      "Migrating a multi-tenant risk and compliance graph to Neo4j. The work covers graph modeling, synchronization with PostgreSQL and access controls.",
      "Designing the ontology for a GraphRAG integration with the existing AI assistant.",
    ],
    technologies: ["Neo4j", "PostgreSQL", "GraphRAG"],
  },
  {
    id: "bit-and-books",
    marker: "knight",
    organization: "Bit&Books Inc.",
    role: "AI Intern",
    result: "1,880 items processed during the internship",
    period: "July–August 2026",
    location: "Remote — Ottawa, Canada",
    highlights: [
      "Converted invoices and receipts into bookkeeping transactions with PaddleOCR-VL and an LLM, recovering missing fields and checking totals.",
      "Used BGE-M3 and Qdrant to retrieve Chart of Accounts candidates, then used an LLM to select the account and flag uncertain classifications.",
      "Deployed vLLM on RunPod GPUs and connected it to a Python task queue with parallel workers.",
    ],
    technologies: ["Python", "FastAPI", "PaddleOCR-VL", "BGE-M3", "Qdrant", "vLLM", "RunPod"],
  },
  {
    id: "kian",
    marker: "rook",
    organization: "KIAN Technology",
    role: "DevOps Intern",
    period: "July–August 2025",
    location: "Tunis, Tunisia",
    highlights: [
      "Deployed Wazuh on DigitalOcean Kubernetes for security monitoring and integrated Falco DaemonSets for webhook-based runtime alerts.",
      "Automated infrastructure provisioning with Terraform.",
    ],
    technologies: ["Kubernetes", "Wazuh", "Falco", "Terraform", "DigitalOcean"],
  },
  {
    id: "actia",
    marker: "bishop",
    organization: "ACTIA",
    role: "Mobile & Web Development Intern",
    period: "July–August 2024",
    location: "Tunis, Tunisia",
    highlights: [
      "Developed an e-bike battery monitoring app and battery-health dashboard using Flutter, Flask, and Firebase.",
      "Automated builds with Docker and Jenkins CI/CD.",
    ],
    technologies: ["Flutter", "Python", "Flask", "Firebase", "Docker", "Jenkins"],
  },
];

export const education: Experience[] = [
  {
    id: "insat",
    marker: "pawn",
    organization: "National Institute of Applied Sciences and Technology (INSAT)",
    role: "Engineering Degree in Computer Networks and Telecommunications",
    period: "Expected graduation 2027",
    location: "Tunis, Tunisia",
    technologies: ["Machine Learning and Deep Learning", "Software Architecture", "Microservices", "Cloud Computing"],
  },
];
