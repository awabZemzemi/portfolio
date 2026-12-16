import type { Box, Diagram } from "./model";

// Zone-crossing gaps are 70 units so a step badge fits between two zone frames.
const narrowPositions: [string, number, number][] = [
  ["operator", 46, 65], ["api", 181, 81], ["agent", 332, 65], ["tool", 438, 65],
  ["collector", 544, 81], ["kube", 695, 81], ["records", 818, 81],
];
const narrow = Object.fromEntries(narrowPositions.map(([id, y, height]): [string, Box] => [id, [25, y, 270, height]]));

export const aiopsDiagram: Diagram = {
  id: "investigation-architecture",
  title: "System architecture",
  heading: "h2",
  description: "FastAPI authenticates the operator and authorizes namespace access before LangGraph runs. Diagnostic tools use ServiceAccount credentials for read-only Kubernetes requests, where RBAC is enforced independently. Evidence returns through ToolNode to AgentNode. A diagnosis returns to the operator through FastAPI.",
  zones: [
    { label: "Client", nodes: ["operator"] },
    { label: "Application layer", nodes: ["api"] },
    { label: "Agent execution · LangGraph", nodes: ["agent", "tool", "collector"] },
    { label: "Infrastructure", nodes: ["kube", "records"] },
  ],
  nodes: [
    { id: "operator", title: "Operator", details: ["API client"], kind: "client" },
    { id: "api", title: "FastAPI", details: ["Bearer authentication", "Namespace authorization"], kind: "service", boundary: "application" },
    { id: "agent", title: "AgentNode", details: ["Select a tool or answer"], kind: "agent" },
    { id: "tool", title: "ToolNode", details: ["Dispatch the selected tool"], kind: "agent" },
    { id: "collector", title: "Diagnostic tools", details: ["Read-only collectors", "ServiceAccount credentials"], kind: "tool" },
    { id: "kube", title: "Kubernetes API", details: ["Enforce Kubernetes RBAC", "Namespace-scoped reads"], kind: "service", boundary: "kubernetes" },
    { id: "records", title: "Cluster evidence", details: ["Pod status · Logs · Events", "Metrics when available"], kind: "store" },
  ],
  edges: [
    { id: "request", from: "operator", to: "api", flow: "request", signalColor: "var(--flow-gold)", offset: -9, label: "POST", step: 1 },
    { id: "invoke", from: "api", to: "agent", flow: "request", offset: -9, label: "invoke", step: 2 },
    { id: "select", from: "agent", to: "tool", flow: "tools", offset: -9, label: "tool call", step: 3 },
    { id: "dispatch", from: "tool", to: "collector", flow: "tools", offset: -9 },
    { id: "query", from: "collector", to: "kube", flow: "tools", offset: -9, label: "read", step: 4 },
    { id: "read", from: "records", to: "kube", flow: "evidence", label: "Resource data" },
    { id: "evidence", from: "kube", to: "collector", flow: "evidence", offset: 9, label: "evidence", step: 5 },
    { id: "result", from: "collector", to: "tool", flow: "evidence", offset: 9 },
    { id: "resume", from: "tool", to: "agent", flow: "evidence", offset: 9 },
    { id: "diagnosis", from: "agent", to: "api", flow: "response", offset: 9 },
    { id: "response", from: "api", to: "operator", flow: "response", offset: 9, label: "response", step: 6 },
  ],
  layouts: {
    wide: {
      // Two rows: the request runs left to right along the top, the cluster read runs right to left along the bottom.
      size: [1120, 300],
      boxes: {
        operator: [20, 52, 140, 84], api: [270, 52, 200, 84], agent: [560, 52, 200, 84], tool: [875, 52, 225, 84],
        records: [20, 198, 195, 84], kube: [345, 198, 185, 84], collector: [875, 198, 225, 84],
      },
    },
    medium: {
      size: [656, 562], hiddenLabels: ["read", "invoke"],
      boxes: {
        operator: [22, 48, 240, 80], api: [368, 48, 266, 80],
        agent: [22, 219, 240, 73], tool: [22, 337, 240, 73], collector: [22, 454, 240, 80],
        kube: [368, 454, 266, 80], records: [368, 323, 266, 80],
      },
      labelShift: { invoke: [0, -12] },
      verticalTrack: .85,
      axes: { invoke: "vertical", diagnosis: "vertical" },
    },
    narrow: {
      size: [320, 917], boxes: narrow, verticalTrack: .93,
      // The caption lists the numbered steps, so the narrow drawing keeps the badges and drops the words.
      hiddenLabels: ["read", "request", "invoke", "select", "query", "evidence", "response"],
      labelShift: { request: [0, -10], response: [0, -10], invoke: [0, -10], query: [0, -10], evidence: [0, -10] },
    },
  },
  steps: [
    { label: "Investigation request", nodes: ["operator", "api"], edges: ["request"], duration: 480,
      example: "The example request is to investigate crash-demo in the aiops namespace. The lab capture starts at the collectors." },
    { label: "Bearer authentication and namespace authorization", nodes: ["api"], duration: 410, inspect: "application",
      example: "Access to aiops is checked before the agent can use any cluster tools." },
    { label: "LangGraph selects and dispatches a diagnostic tool", nodes: ["agent", "tool", "collector"], edges: ["invoke", "select", "dispatch"], duration: 940,
      example: "For a restart loop, the useful checks are container status, previous logs and events. The lab CLI called them directly." },
    { label: "The Kubernetes API authenticates the ServiceAccount and enforces RBAC", nodes: ["collector", "kube"], edges: ["query"], duration: 520, inspect: "kubernetes",
      example: "The lab account could read pod logs in aiops. A separate permission check denied listing pods in default." },
    { label: "Pod status, logs, Events and available metrics return to the collector", nodes: ["records", "kube", "collector"], edges: ["read", "evidence"], duration: 740,
      example: "The pod phase was Running, but the container was waiting after 2,874 restarts. Metrics returned HTTP 404." },
    { label: "Evidence returns to AgentNode, which can request another tool call", nodes: ["agent"], edges: ["result", "resume"], duration: 800,
      example: "The previous log says the database connection failed. Inspecting the test manifest reveals that it prints this line unconditionally." },
    { label: "FastAPI returns the diagnosis to the operator", nodes: ["operator"], edges: ["diagnosis", "response"], duration: 760,
      example: "I found that the fixture exits with code 1. There is no evidence of an actual database outage." },
  ],
};
