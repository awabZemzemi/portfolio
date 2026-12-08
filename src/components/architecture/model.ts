export const flows = {
  event: { label: "Transaction event", color: "var(--flow-neutral)" },
  features: { label: "Feature vector", color: "var(--flow-gold)" },
  prediction: { label: "Prediction event", color: "var(--flow-green)", dashed: true },
  experiment: { label: "Training data / artifact", color: "var(--flow-gold)" },
  model: { label: "Configured model lookup", color: "var(--flow-gold)", dashed: true },
  automation: { label: "Pipeline stage", color: "var(--flow-neutral)" },
  request: { label: "Request", color: "var(--flow-neutral)" },
  tools: { label: "Tool call", color: "var(--flow-gold)" },
  evidence: { label: "Returning evidence", color: "var(--flow-green)", dashed: true },
  response: { label: "Response", color: "var(--flow-pale)", dashed: true },
  ingestion: { label: "Note processing", color: "var(--flow-neutral)" },
  indexing: { label: "Writes and note ID", color: "var(--flow-gold)" },
  semantic: { label: "Semantic search", color: "var(--flow-green)" },
  graph: { label: "Graph traversal", color: "var(--flow-gold)", dashed: true },
} as const;

export type Flow = keyof typeof flows;
export type Signal = "packet" | "note" | "vector" | "relations" | "passages";
export type Boundary = "application" | "kubernetes";
export type StoreMark = "rows" | "vector" | "relations";
type NodeKind = "client" | "service" | "agent" | "tool" | "store";
export type Node = { id: string; title: string; details: string[]; kind: NodeKind; mark?: StoreMark; boundary?: Boundary };
type Axis = "horizontal" | "vertical";
export type Edge = {
  id: string;
  from: string;
  to: string;
  flow: Flow;
  signal?: Signal;
  signalColor?: string;
  offset?: number;
  label?: string;
};
export type Box = [x: number, y: number, width: number, height: number];
export type Layout = {
  size: [width: number, height: number];
  boxes: Record<string, Box>;
  verticalTrack?: number;
  axes?: Record<string, Axis>;
  routes?: Record<string, { path: string; x: number; y: number; anchor: "start" | "middle" | "end" }>;
  hiddenLabels?: string[];
};
export type Diagram = {
  id: string;
  title: string;
  heading: "h2" | "h3";
  description: string;
  nodes: Node[];
  edges: Edge[];
  zones?: { label: string; nodes: string[] }[];
  layouts: Record<"wide" | "medium" | "narrow", Layout>;
  steps: { label: string; nodes: string[]; edges?: string[]; duration: number; signal?: Signal; together?: boolean; inspect?: Boundary }[];
};
