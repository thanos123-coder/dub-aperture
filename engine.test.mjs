import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("Review a missing address, repetition and excluded overlay independently", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.deepEqual(
    r.coverage.slice(0, 3).map((c) => c.status),
    ["Covered", "Missing", "Possible repetition"],
  );
  assert.equal(r.coverage.at(-1).extraOverlay, true);
  assert.equal(r.requests.at(-1).action, "Review excluded overlay");
});

test("Two unconfirmed forms do not establish coverage", () => {
  const input = structuredClone(example);
  input.evidence.push({ ...input.evidence[1], item: "D2", channel: "spoken" });
  assert.equal(analyze(input).coverage[1].confirmed, 0);
  input.evidence.at(-1).conveys = true;
  assert.equal(analyze(input).coverage[1].status, "Covered");
});

test("Unknown exclusions are errors", () => {
  const input = structuredClone(example);
  input.events[0].omit = "FR";
  assert.throws(() => analyze(input), /excluded release/);
});

test("A pipe inside one item cannot create a third piece of evidence", () => {
  const x = structuredClone(example);
  x.evidence[2].item = "I1 | I2";
  const result = analyze(x);
  const log = result.evidenceLog.filter((e) => e.release === "IT" && e.event === "Address");
  assert.equal(log.length, 2);
  assert.equal(log[0].item, "I1 | I2");
  assert.equal(result.coverage[2].confirmedItems, '"I1 | I2" | I2');
});

test("Loss is evaluated independently per release and channel", () => {
  const [mx, de, it] = analyze(example).channelLoss;
  assert.deepEqual(
    [mx.withoutSpoken, mx.essentialChannel, de.withoutOverlay, it.withoutOverlay, it.spokenItems],
    ["New gap", "spoken", "Already missing", "Still covered", "I1"],
  );
});
test("Multiple overlays can share a single dependency", () => {
  const x = structuredClone(example);
  x.evidence[2].channel = "overlay";
  x.evidence[2].item = "I1 | copy";
  const r = analyze(x).channelLoss[2];
  assert.deepEqual(
    [r.withoutOverlay, r.overlayItems, r.withoutEmbedded],
    ["New gap", '"I1 | copy" | I2', "No change"],
  );
});
test("Every simulated loss agrees with removing the complete channel", () => {
  const x = structuredClone(example);
  x.evidence[1].conveys = true;
  const base = analyze(x).channelLoss;
  for (const c of ["spoken", "embedded", "overlay"]) {
    const actual = analyze({ ...x, evidence: x.evidence.filter((e) => e.channel !== c) }).coverage;
    base.forEach((v, i) => {
      const label = v["without" + c[0].toUpperCase() + c.slice(1)];
      assert.equal(label === "New gap", actual[i].status === "Missing" && v.status !== "Missing");
    });
  }
  assert.equal(base.at(-1).withoutOverlay, "Excluded");
});

test("A channel roll-up separates newly missing, previously missing and excluded facts", () => {
  const x = structuredClone(example);
  x.events.push({ event: "Extra", detail: "House", omit: "" });
  x.evidence.push(
    { item: "I4", release: "IT", event: "Extra", channel: "overlay", conveys: true },
    { item: "I5", release: "IT", event: "Extra", channel: "overlay", conveys: true },
  );
  const rows = analyze(x).channelSummary;
  const italy = rows.find((r) => r.release === "IT" && r.removedChannel === "overlay");
  assert.deepEqual(
    [italy.required, italy.excluded, italy.alreadyMissing, italy.newlyMissing, italy.remainingCovered],
    [2, 1, 0, 1, 1],
  );
  assert.equal(rows.find((r) => r.release === "DE" && r.removedChannel === "spoken").alreadyMissing, 3);
  assert.ok(rows.every((r) => r.totalMissing + r.remainingCovered === r.required));
});
import { calculate } from "./workspace.mjs";
test("Reject excessive exported text before serialization", () => {
  const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)),
    longText = "a".repeat(20000);
  const x = {
    releases: array(2, (j) => ({ release: "R" + j, language: longText })),
    events: array(5000, (j) => ({ event: "E" + j, detail: "Fact", omit: "" })),
    evidence: [],
  };
  assert.throws(() => calculate(x), /too large|split|excessive|limit/i);
});

test("a padded release identifier cannot silently select a different item in a list", () => {
  const x = structuredClone(example);
  x.releases[1].release = x.releases[0].release + " ";
  assert.throws(() => analyze(x), /spaces/);
});
