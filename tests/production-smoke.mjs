import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { Chess } from "chess.js";

const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "0"]);
let output = "";
const exited = once(child, "exit");

try {
  const base = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(`Server startup timed out\n${output}`)), 10_000);
    child.once("error", error => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", code => {
      clearTimeout(timeout);
      reject(new Error(`Server exited with ${code}\n${output}`));
    });
    child.stderr.on("data", chunk => { output += chunk; });
    child.stdout.on("data", chunk => {
      output += chunk;
      const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      if (url && output.includes("Ready")) {
        clearTimeout(timeout);
        resolve(url);
      }
    });
  });

  const pages = [
    ["/", ["Awab Zemzemi", "3GPP RAG System", "3gpp-assistant.png", "second-brain-welcome.png", "/projects/5g-spec-assistant", "/projects/aiops-agent", "/projects/second-brain", "/projects/sentinelml", 'href="/cv.pdf"', "mailto:awab.zemzemi@insat.ucar.tn", "Up for a challenge?"]],
    ["/projects/aiops-agent", ["Autonomous AIOps Agent", "Human interpretation", "CrashLoopBackOff", "Conceptual execution sequence", "data-edge-path"]],
    ["/projects/5g-spec-assistant", ["5G Spec Assistant", "3GPP RAG System", "3gpp-evaluation.png", "57.78%", "75.83%", "TS 23.501 §5.15.5.2.1", "TS 24.501 §8.2.7.1", "51/60 (85%)", "Earlier saved run", "Soft query routing", "id=\"spec-example-source\"", "https://github.com/awabZemzemi/3gpp_rag_sysytem"]],
    ["/projects/second-brain", ["Second Brain", "second-brain-workspace.png", "second-brain-graph.png", "Neo4j Browser", "six sample notes", "Follow the note ID", "31 question", "GraphRAG question answering", "Conceptual execution sequence"]],
    ["/projects/sentinelml", ["SentinelML", "0.875", "0.678", "72%", "1,496,754", "Offline Training", "Online Transaction Inference", "One project, two connected pipelines", "Saved notebook output", "https://github.com/SentineMl/MLOps", "https://github.com/SentineMl/SentinelML"]],
  ];

  for (const [path, markers] of pages) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.doesNotMatch(html, /\{\{TODO:/, path);
    assert.ok(html.includes("Watch demo"), path);
    assert.doesNotMatch(html, /<video[^>]+src=/);
    if (path !== "/") assert.ok(html.includes("Start walkthrough"), path);
    if (path === "/") {
      for (const marker of ["Engineering impact", "18.05", "Currently exploring", "Your move", "Move sounds", "Copy email address", "Technical expertise", 'href="#expertise"', "Kubernetes investigation", "CrashLoopBackOff",
        "Explore the graph", "Transaction scoring", "Simulation", "1,880 items processed", "VamiSec", "Bit&amp;Books Inc."]) {
        assert.ok(html.includes(marker), `Missing homepage content: ${marker}`);
      }
      assert.match(html, /<section id="home"[^>]*>[\s\S]*?<section[^>]*aria-labelledby="hero-chess-title"[^>]*>[\s\S]*?aria-label="Chessboard"/);
      assert.doesNotMatch(html, /<footer\b[\s\S]*?Up for a challenge\?/);
      assert.deepEqual([...html.matchAll(/<a\b[^>]*class="project-link"[^>]*href="\/projects\/([^"]+)"/g)].map(match => match[1]), [
        "aiops-agent", "5g-spec-assistant", "second-brain", "sentinelml",
      ]);
    }
    for (const marker of ["<title>", 'name="description"', 'property="og:title"', ...markers]) {
      assert.ok(html.includes(marker), `${path} should contain ${marker}`);
    }
  }

  for (const [path] of pages.slice(1)) {
    const clip = await fetch(base + path.replace("/projects/", "/demos/") + ".mp4");
    assert.equal(clip.status, 200);
    assert.match(clip.headers.get("content-type") ?? "", /video\/mp4/);
    assert.equal(Buffer.from(await clip.arrayBuffer()).subarray(4, 8).toString(), "ftyp");
  }

  const pdf = await fetch(base + "/cv.pdf");
  assert.equal(pdf.status, 200);
  assert.match(pdf.headers.get("content-type") ?? "", /application\/pdf/);
  assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString(), "%PDF-");

  for (const path of ["/icon.svg", "/robots.txt", "/sitemap.xml", "/3gpp-assistant.png", "/3gpp-evaluation.png", "/second-brain-welcome.png", "/second-brain-workspace.png", "/second-brain-graph.png"]) {
    assert.equal((await fetch(base + path)).status, 200, path);
  }

  const sitemap = await (await fetch(base + "/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
  assert.deepEqual(urls.map(url => url.pathname).sort(), pages.map(([path]) => path).sort());
  assert.ok(urls.every(url => url.protocol === "https:" && url.origin === urls[0].origin));
  const robots = await (await fetch(base + "/robots.txt")).text();
  assert.ok(robots.includes(`Sitemap: ${urls[0].origin}/sitemap.xml`));

  const postChess = (history) => fetch(base + "/api/chess/move", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ history }),
  });
  const opening = { from: "e2", to: "e4" };
  const response = await postChess([opening]);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const { move } = await response.json();
  const game = new Chess();
  game.move(opening);
  assert.ok(move && game.moves({ verbose: true }).some(candidate =>
    candidate.from === move.from && candidate.to === move.to && candidate.promotion === move.promotion,
  ));

  assert.equal((await postChess("invalid")).status, 400);
  assert.equal((await postChess([{ from: "e2", to: "e5" }])).status, 400);
  assert.equal((await postChess([{ ...opening, promotion: "q" }])).status, 400);
  assert.equal((await postChess([opening, { from: "e7", to: "e5" }])).status, 400);
  assert.equal((await postChess("a".repeat(33 * 1024))).status, 413);

  const mate = new Chess();
  const matingHistory = ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qxf7#"]
    .map(notation => {
      const { from, to } = mate.move(notation);
      return { from, to };
    });
  assert.ok(mate.isCheckmate());
  const terminalResponse = await postChess(matingHistory);
  assert.equal(terminalResponse.status, 200);
  assert.deepEqual(await terminalResponse.json(), { move: null });

  console.log("Production smoke tests passed for all five pages, public assets, and the chess bot.");
} finally {
  child.kill();
  await exited;
}
