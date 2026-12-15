const label = "Graph schema. Two notes mention the same entity, which depends on another entity.";

/** `compact` is the project-card preview: the same four nodes on a smaller canvas, so labels stay at 12px or more. */
export function KnowledgeGraphDiagram({ markerId, compact = false }: { markerId: string; compact?: boolean }) {
  const marker = (
    <defs>
      <marker id={markerId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0 0L8 4L0 8" fill="var(--knowledge-edge)" />
      </marker>
    </defs>
  );
  if (compact) {
    return (
      <svg className="knowledge-graph-diagram" viewBox="0 0 280 168" role="img" aria-label={label}>
        {marker}
        <g className="knowledge-graph-connections" fill="none" stroke="var(--knowledge-edge)" strokeWidth="1.3" markerEnd={`url(#${markerId})`}>
          <path d="M72 30C104 30 92 80 122 82" /><path d="M72 138C104 138 92 88 122 86" /><path d="M182 84H214" />
        </g>
        <g fill="var(--knowledge-node)" stroke="var(--knowledge-outline)" strokeWidth="1.2">
          <rect x="6" y="13" width="66" height="34" rx="3" /><rect x="6" y="121" width="66" height="34" rx="3" />
          <circle cx="152" cy="84" r="30" /><circle cx="246" cy="84" r="30" />
        </g>
        <g className="knowledge-graph-node-labels" textAnchor="middle" fill="var(--knowledge-text)" fontSize="15" fontWeight="500">
          <text x="39" y="35">Note A</text><text x="39" y="143">Note B</text><text x="152" y="89">Entity</text><text x="246" y="89">Entity</text>
        </g>
        <g className="knowledge-graph-edge-labels" fill="var(--knowledge-relation)" fontSize="14" fontFamily="var(--font-mono)">
          <text x="84" y="22">MENTIONS</text><text x="84" y="158">MENTIONS</text><text x="199" y="42" textAnchor="middle">DEPENDS_ON</text>
        </g>
      </svg>
    );
  }
  return (
    <svg className="knowledge-graph-diagram" viewBox="0 0 370 215" role="img" aria-label={label}>
      {marker}
      <g className="knowledge-graph-connections" fill="none" stroke="var(--knowledge-edge)" markerEnd={`url(#${markerId})`}>
        <path d="M78 51C126 51 107 107 151 107" /><path d="M78 165C126 165 107 114 151 114" /><path d="M210 111H302" />
      </g>
      <g fill="var(--knowledge-node)" stroke="var(--knowledge-outline)">
        <rect x="20" y="35" width="58" height="32" rx="3" /><rect x="20" y="149" width="58" height="32" rx="3" />
        <circle cx="181" cy="111" r="29" /><circle cx="330" cy="111" r="28" />
      </g>
      <g className="knowledge-graph-node-labels" textAnchor="middle" fill="var(--knowledge-text)" fontSize="13"><text x="49" y="56">Note A</text><text x="49" y="170">Note B</text><text x="181" y="116">Entity</text><text x="330" y="116">Entity</text></g>
      <g className="knowledge-graph-edge-labels" fill="var(--knowledge-relation)" fontSize="12" fontFamily="var(--font-mono)"><text x="106" y="54">MENTIONS</text><text x="106" y="174">MENTIONS</text><text x="216" y="99">DEPENDS_ON</text></g>
    </svg>
  );
}

export function KnowledgeGraph() {
  return (
    <figure className="knowledge-graph" data-surface="dark">
      <KnowledgeGraphDiagram markerId="knowledge-edge" />
      <figcaption className="mono-label">Conceptual schema · notes and entities</figcaption>
    </figure>
  );
}
