import { RouteSignal, StoreNotation } from "./diagram-marks";
import { flows, lines, type Box, type Diagram, type Edge, type Layout, type Node } from "./model";

const LABEL_CHAR = 8.45; // advance of the 14px mono label face
const BADGE = 21;

function connection(edge: Edge, layout: Layout): { path: string; x: number; y: number; anchor: "start" | "middle" | "end" } {
  if (layout.routes?.[edge.id]) return layout.routes[edge.id];
  const [ax, ay, aw, ah] = layout.boxes[edge.from];
  const [bx, by, bw, bh] = layout.boxes[edge.to];
  const offset = edge.offset ?? 0;
  const horizontal = layout.axes?.[edge.id]
    ? layout.axes[edge.id] === "horizontal"
    : ax + aw <= bx || bx + bw <= ax;
  if (horizontal) {
    const rightward = bx > ax;
    const x1 = rightward ? ax + aw : ax;
    const x2 = rightward ? bx : bx + bw;
    const y1 = ay + ah / 2 + offset;
    const y2 = by + bh / 2 + offset;
    const middle = (x1 + x2) / 2;
    // Forward arrows are labelled above their line; the parallel return arrow is labelled below it.
    const y = offset > 0 ? Math.max(y1, y2) + 19 : Math.min(y1, y2) - 8;
    return { path: `M${x1} ${y1} H${middle} V${y2} H${x2}`, x: middle, y, anchor: "middle" };
  }
  const downward = by > ay;
  const y1 = downward ? ay + ah : ay;
  const y2 = downward ? by : by + bh;
  const track = layout.verticalTrack ?? .5;
  const x1 = ax + aw * track + offset;
  const x2 = bx + bw * track + offset;
  // Keep parallel return paths separate through the bend as well as at the ports.
  const middle = (y1 + y2) / 2 + offset;
  return {
    path: `M${x1} ${y1} V${middle} H${x2} V${y2}`,
    x: offset < 0 ? Math.min(x1, x2) - 9 : Math.max(x1, x2) + 9,
    y: (y1 + y2) / 2 + 5,
    anchor: offset < 0 ? "end" : "start",
  };
}

/** A numbered badge, the label text, or both, laid out around the anchor point. */
function EdgeLabel({ x, y, anchor, step, text, color }: { x: number; y: number; anchor: "start" | "middle" | "end"; step?: number; text?: string; color: string }) {
  const textWidth = text ? text.length * LABEL_CHAR : 0;
  const total = (step ? BADGE : 0) + (step && text ? 6 : 0) + textWidth;
  const start = anchor === "middle" ? x - total / 2 : anchor === "end" ? x - total : x;
  return (
    <g className="architecture-edge-label">
      {step && <>
        <circle className="architecture-step-badge" cx={start + BADGE / 2} cy={y - 5} r={BADGE / 2} style={{ fill: color }} />
        <text className="architecture-step" x={start + BADGE / 2} y={y} textAnchor="middle">{step}</text>
      </>}
      {text && <text className="architecture-label" x={start + (step ? BADGE + 6 : 0)} y={y}>{text}</text>}
    </g>
  );
}

function ArchitectureNode({ node, box }: { node: Node; box: Box }) {
  const [x, y, width, height] = box;
  const textX = node.kind === "client" ? 12 : 14;
  return (
    <g transform={`translate(${x} ${y})`} className={`architecture-node node-${node.kind}`} data-diagram-node={node.id} data-policy-node={node.boundary}>
      {node.kind === "store" ? (
        <>
          <path className="architecture-node-shape" d={`M0 8 Q0 0 ${width / 2} 0 T${width} 8 V${height - 8} Q${width} ${height} ${width / 2} ${height} T0 ${height - 8} Z`} />
          <path className="architecture-store-rim" d={`M0 8 Q0 15 ${width / 2} 15 T${width} 8`} />
        </>
      ) : node.kind === "agent" ? (
        <path className="architecture-node-shape" d={`M0 0 H${width - 10} L${width} 10 V${height} H0 Z`} />
      ) : (
        <rect className="architecture-node-shape" width={width} height={height} />
      )}
      {node.kind === "service" && <path className="architecture-service-rail" d={`M3 0 V${height}`} />}
      {node.mark && <StoreNotation mark={node.mark} x={width - 28} />}
      <text className="architecture-node-title" x={textX} y={node.kind === "store" ? 35 : 27}>{node.title}</text>
      {node.details.map((line, index) => (
        <text
          key={line}
          className={line.startsWith("POST ") ? "architecture-node-detail architecture-label" : "architecture-node-detail"}
          x={textX}
          y={(node.kind === "store" ? 54 : 47) + index * 17}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

export function ArchitectureMap({ diagram }: { diagram: Diagram }) {
  return <>
    {Object.entries(diagram.layouts).map(([variant, layout]) => {
      const prefix = `${diagram.id}-${variant}`;
      const zones = (diagram.zones ?? []).map(zone => {
        const boxes = zone.nodes.map(id => layout.boxes[id]);
        return {
          label: zone.label,
          left: Math.min(...boxes.map(box => box[0])) - 10,
          top: Math.min(...boxes.map(box => box[1])) - 31,
          right: Math.max(...boxes.map(([x, , width]) => x + width)) + 10,
          bottom: Math.max(...boxes.map(([, y, , height]) => y + height)) + 11,
        };
      });
      return (
        <svg className={`architecture-canvas architecture-${variant}`} data-layout={variant} viewBox={`0 0 ${layout.size.join(" ")}`} aria-hidden="true" key={variant}>
          <defs>
            {Array.from(new Set(diagram.edges.map(edge => edge.flow))).map(flow => (
              <marker key={flow} id={`${prefix}-${flow}`} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
                <path d="M0 0 8 4 0 8Z" fill={flows[flow].color} />
              </marker>
            ))}
          </defs>
          {zones.map(({ label, left, top, right, bottom }) => (
            <g className="architecture-zone" key={label}>
              <rect x={left} y={top} width={right - left} height={bottom - top} />
              <line x1={left} x2={right} y1={top} y2={top} />
            </g>
          ))}
          {diagram.edges.map(edge => {
            const { path } = connection(edge, layout);
            const flow = flows[edge.flow];
            const line = lines[flow.line];
            return <g key={edge.id} className="architecture-edge" data-diagram-edge={edge.id} data-from={edge.from} data-to={edge.to} data-signal-shape-override={edge.signal} data-signal-color={edge.signalColor ?? flow.color}>
              <path data-edge-path="" d={path} stroke={flow.color} strokeWidth={line.width} strokeDasharray={line.dash} strokeLinecap={flow.line === "dotted" ? "round" : undefined} markerEnd={`url(#${prefix}-${edge.flow})`} />
            </g>;
          })}
          {diagram.nodes.map(node => <ArchitectureNode
            key={node.id}
            node={node}
            box={layout.boxes[node.id]}
          />)}
          {/* Labels are drawn last so neither a node nor a crossing arrow covers them. */}
          {zones.map(({ label, left, top }) => <text key={label} className="architecture-label architecture-zone-label" x={left + 10} y={top + 20}>{label}</text>)}
          {diagram.edges.map(edge => {
            const text = edge.label && !layout.hiddenLabels?.includes(edge.id) ? edge.label : undefined;
            if (!text && !edge.step) return null;
            const { x: baseX, y: baseY, anchor } = connection(edge, layout);
            const [dx, dy] = layout.labelShift?.[edge.id] ?? [0, 0];
            const x = baseX + dx;
            const y = baseY + dy;
            return <EdgeLabel key={edge.id} x={x} y={y} anchor={anchor} step={edge.step} text={text} color={flows[edge.flow].color} />;
          })}
          <g className="architecture-signals">
            <RouteSignal />
            {diagram.steps.some(step => step.together) && <RouteSignal />}
          </g>
        </svg>
      );
    })}
  </>;
}
