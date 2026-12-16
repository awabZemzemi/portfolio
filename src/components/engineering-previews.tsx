import { Activity, Terminal } from "lucide-react";
import capture from "../../docs/aiops-demo/evidence.json";

export function Diagnostics() {
  const container = capture.stages.find(stage => stage.id === "evidence")!.containers![0];
  const { namespace, pod } = capture.scenario.target;
  return (
    <div className="preview-console">
      <p className="console-heading"><Terminal size={17} />Kind lab <span>Saved capture</span></p>
      <div className="console-output">
        <p><b>$</b> kubectl get pod {pod} -n {namespace}</p>
        <p>STATUS <em>{container.state.reason}</em></p>
        <p>RESTARTS {container.restart_count.toLocaleString("en-US")} · EXIT {container.previous_termination.exit_code}</p>
        <p><b>$</b> kubectl logs {pod} -n {namespace} --previous</p>
        {container.logs.previous.lines.map(line => <p key={line}>{line}</p>)}
      </div>
    </div>
  );
}

// Illustrative events, distinct from the notebook metrics in the case study.
const scores = [16, 23, 13, 21, 18, 33, 14, 19, 26, 34, 18, 78, 32, 24, 21, 12, 19, 23, 17, 25, 44, 28, 24, 18, 32, 22, 89, 35, 23, 13, 32, 28, 19, 22, 25, 16];
export function TransactionStream() {
  return (
    <div className="preview-console">
      <p className="console-heading"><Activity size={17} />Isolation Forest <span>Simulation</span></p>
      <div className="stream-body">
        <div className="stream-label"><span>Transaction risk</span><strong>2 flagged</strong></div>
        <div className="stream-bars" role="img" aria-label="Two simulated transactions cross the risk threshold">
          {scores.map((score, index) => (
            <i key={index} style={{ height: score + "%", animationDelay: index * 65 + "ms" }} data-flag={score > 65 || undefined} />
          ))}
        </div>
        <ol className="stream-path" role="list"><li>Kafka</li><li>Features</li><li>Predictions</li></ol>
      </div>
    </div>
  );
}
