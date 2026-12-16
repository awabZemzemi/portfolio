/** Line styles. Within one diagram every flow has its own colour and its own style. */
export const lines = {
  solid: { dash: undefined, width: 1.5 },
  heavy: { dash: undefined, width: 2.8 },
  dashed: { dash: "8 5", width: 1.5 },
  dotted: { dash: "0.1 5.5", width: 2.4 },
  dashdot: { dash: "10 4 1.5 4", width: 1.5 },
  short: { dash: "3 3", width: 1.5 },
} as const;
export type Line = keyof typeof lines;

export const flows = {
  event: { label: "Transaction event", color: "var(--flow-cream)", line: "solid" },
  features: { label: "Feature vector", color: "var(--flow-mint)", line: "dotted" },
  prediction: { label: "Prediction event", color: "var(--flow-sky)", line: "dashdot" },
  experiment: { label: "Training data / artifact", color: "var(--flow-rose)", line: "heavy" },
  model: { label: "Configured model lookup", color: "var(--flow-gold)", line: "dashed" },
  automation: { label: "Pipeline stage", color: "var(--flow-gold)", line: "dashed" },
  request: { label: "Request", color: "var(--flow-cream)", line: "solid" },
  tools: { label: "Tool call", color: "var(--flow-gold)", line: "dashed" },
  evidence: { label: "Returning evidence", color: "var(--flow-mint)", line: "dotted" },
  response: { label: "Response", color: "var(--flow-sky)", line: "dashdot" },
  ingestion: { label: "Note processing", color: "var(--flow-cream)", line: "solid" },
  indexing: { label: "Writes and note ID", color: "var(--flow-gold)", line: "dashed" },
  semantic: { label: "Semantic search", color: "var(--flow-rose)", line: "short" },
  graph: { label: "Graph traversal", color: "var(--flow-gold)", line: "dashed" },
} as const satisfies Record<string, { label: string; color: string; line: Line }>;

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
  /** Position in the numbered sequence shown on the arrow and in the caption. */
  step?: number;
};
export type Box = [x: number, y: number, width: number, height: number];
export type Layout = {
  size: [width: number, height: number];
  boxes: Record<string, Box>;
  verticalTrack?: number;
  axes?: Record<string, Axis>;
  routes?: Record<string, { path: string; x: number; y: number; anchor: "start" | "middle" | "end" }>;
  hiddenLabels?: string[];
  /** Nudges a label away from a zone heading or a neighbouring box. */
  labelShift?: Record<string, [dx: number, dy: number]>;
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
  steps: { label: string; example: string; nodes: string[]; edges?: string[]; duration: number; signal?: Signal; together?: boolean; inspect?: Boundary }[];
};
