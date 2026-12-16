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
export type ProjectPreview =
  | { kind: "flow"; title: string; nodes: [FlowNode, FlowNode, FlowNode, FlowNode] }
  | { kind: "knowledge-graph"; title: string }
  | { kind: "screenshot"; title: string; src: string; width: number; height: number; alt: string };

export interface Experience {
  id: string;
  role: string;
  organization: string;
  period: string;
  location?: string;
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
    "I study Computer Networks and Telecommunications at INSAT and build AI agents and LLM applications. My work connects retrieval and model inference with the backend services that make them usable.",
    "I’ve worked on document processing, GPU-hosted inference, and Kubernetes infrastructure. I’m interested in making those systems reliable and maintainable, from validating model output to tracing failures after deployment.",
  ],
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
    preview: {
      kind: "flow",
      title: "Investigation flow",
      nodes: [
        { title: "FastAPI", detail: "Authorize namespace" },
        { title: "LangGraph", detail: "Select a tool" },
        { title: "Diagnostic tools", detail: "Collect evidence" },
        { title: "Kubernetes", detail: "Enforce read-only RBAC" },
      ],
    },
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
    preview: specAssistant.workspace,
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
    preview: secondBrain.welcome,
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
    preview: {
      kind: "flow",
      title: "Transaction scoring pipeline",
      nodes: [
        { title: "Transactions", detail: "Dataset replay" },
        { title: "Kafka", detail: "Raw event stream" },
        { title: "Features", detail: "Process and publish" },
        { title: "Inference", detail: "Score → predictions" },
      ],
    },
  },
];

export const experience: Experience[] = [
  {
    id: "vamisec",
    organization: "VamiSec",
    role: "AI Engineer (Part-time)",
    period: "December 2026 – Present",
    highlights: [
      "Working on the migration of a multi-tenant GRC knowledge graph from PostgreSQL-derived in-memory graphs to Neo4j, covering graph modelling, synchronization and access control.",
      "Scope includes ontology design and GraphRAG integration with the existing AI assistant for grounded risk and compliance reasoning.",
    ],
    technologies: ["Neo4j", "PostgreSQL", "GraphRAG"],
  },
  {
    id: "bit-and-books",
    organization: "Bit&Books Inc.",
    role: "AI Intern",
    period: "July–August 2026",
    location: "Remote — Ottawa, Canada",
    highlights: [
      "Built a PaddleOCR-VL and LLM pipeline that converts invoices and receipts into bookkeeping transactions, recovers missing fields and line items, and checks arithmetic and totals.",
      "Used BGE-M3 and Qdrant to retrieve Chart of Accounts candidates, then used an LLM to select the account and flag uncertain classifications.",
      "Deployed vLLM inference on RunPod GPUs and wired it into a Python backend with a task queue and parallel workers. Processed 1,880 document-processing items during the internship.",
    ],
    technologies: ["Python", "FastAPI", "PaddleOCR-VL", "BGE-M3", "Qdrant", "vLLM", "RunPod"],
  },
  {
    id: "kian",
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
    organization: "National Institute of Applied Sciences and Technology (INSAT)",
    role: "Engineering Degree in Computer Networks and Telecommunications",
    period: "Expected graduation 2027",
    location: "Tunis, Tunisia",
    technologies: ["Machine Learning and Deep Learning", "Software Architecture", "Microservices", "Cloud Computing"],
  },
];
