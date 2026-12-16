import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { aiopsDiagram } from "../src/components/architecture/aiops-data.ts";
import { ingestionDiagram, retrievalDiagram } from "../src/components/architecture/knowledge-data.ts";
import { resolveSiteOrigin } from "../src/config/site.ts";
import { sentinelSystem } from "../src/components/architecture/sentinel-data.ts";
import { specAnswering, specIndexing } from "../src/components/architecture/spec-assistant-data.ts";

for (const diagram of [aiopsDiagram, ingestionDiagram, retrievalDiagram, sentinelSystem, specIndexing, specAnswering]) {
  test(`${diagram.title} has valid layout, edge, and playback references`, () => {
    const ids = diagram.nodes.map(node => node.id);
    const edges = diagram.edges.map(edge => edge.id);
    assert.equal(ids.length, new Set(ids).size);
    assert.equal(edges.length, new Set(edges).size);
    for (const { boxes, size: [width, height] } of Object.values(diagram.layouts)) {
      assert.deepEqual(Object.keys(boxes).sort(), [...ids].sort());
      for (const [x, y, w, h] of Object.values(boxes)) {
        assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height);
      }
    }
    for (const edge of diagram.edges) {
      assert.ok(ids.includes(edge.from) && ids.includes(edge.to));
    }
    for (const id of ids) {
      assert.ok(diagram.steps.some(step => step.nodes.includes(id)), `Missing walkthrough for ${id}`);
    }
    for (const step of diagram.steps) {
      assert.ok(step.example.trim());
      assert.ok(step.nodes.every(id => ids.includes(id)) && (step.edges ?? []).every(id => edges.includes(id)));
    }
  });
}

test("SentinelML connects offline registration to online lookup without a mobile node crossing", () => {
  assert.deepEqual(sentinelSystem.zones.map(zone => zone.label), ["Offline · MLOps repository", "Online · SentinelML repository"]);
  const handoff = sentinelSystem.edges.find(edge => edge.id === "lookup");
  assert.equal(handoff?.from, "registry");
  assert.equal(handoff?.to, "infer");
  assert.ok(sentinelSystem.layouts.narrow.routes?.lookup?.path);
});

test("keeps live Kind data separate from the unsent request and human interpretation", () => {
  const evidence = JSON.parse(readFileSync(new URL("../docs/aiops-demo/evidence.json", import.meta.url), "utf8"));
  const [request, tools, snapshot, interpretation, result] = evidence.stages;
  assert.equal(request.submitted, false);
  assert.equal(tools.agentSelectedTools, null);
  assert.equal(snapshot.provenance, "live-kind-snapshot");
  assert.equal(snapshot.containers[0].state.reason, "CrashLoopBackOff");
  assert.equal(interpretation.agentAnswer, null);
  assert.equal(result.investigationId, null);
  assert.equal(result.apiResponseMetadata, null);
});

test("only accepts a plain HTTPS origin for public metadata", () => {
  assert.equal(resolveSiteOrigin(undefined), undefined);
  assert.equal(resolveSiteOrigin("http://site.example"), undefined);
  assert.equal(resolveSiteOrigin("https://site.example/private"), undefined);
  assert.equal(resolveSiteOrigin("https://user@site.example"), undefined);
  assert.equal(resolveSiteOrigin("https://site.example/?query=example"), undefined);
  assert.equal(resolveSiteOrigin("https://site.example/"), "https://site.example");
});

test("3GPP ranks reproduce Recall@5 on the frozen answerable questions", () => {
  const cases = JSON.parse(readFileSync(new URL("../src/config/3gpp-retrieval.json", import.meta.url), "utf8"));
  assert.equal(cases.length, 30);
  assert.equal(new Set(cases.map(item => item.id)).size, 30);
  assert.ok(cases.some(item => item.id === "C03"));
  for (const run of ["bge", "voyage"]) {
    for (const { sections } of cases) {
      assert.ok(sections.length);
      assert.equal(new Set(sections.map(s => s.clause)).size, sections.length);
      const ranks = sections.map(s => s[run]).filter(rank => rank !== null);
      assert.equal(new Set(ranks).size, ranks.length);
      assert.ok(ranks.every(rank => Number.isInteger(rank) && rank >= 1 && rank <= 5));
    }
    const recall = rows => (100 * rows.reduce((sum, { sections }) =>
      sum + sections.filter(s => s[run] !== null).length / sections.length, 0) / rows.length).toFixed(2);
    assert.equal(recall(cases), run === "bge" ? "57.78" : "75.83");
    assert.equal(recall(cases.filter(item => item.id.startsWith("C"))), run === "bge" ? "38.33" : "72.50");
  }
});
