import test from "node:test";
import assert from "node:assert/strict";
import { steps, lift, wires } from "../src/guide.js";
import { drone } from "../src/scene.js";

test("all assembly stages have geometry or a circuit board", () => {
  const { body, props } = drone();
  assert.equal(props.length, 4);
  const stages = new Set([3, 4]);
  body.traverse((part) => {
    if (part.isMesh) stages.add(part.userData.stage);
  });
  assert.deepEqual(
    [...stages].sort(),
    steps.map((_, i) => i),
  );
  assert.equal(lift.length, steps.length);
});

test("23 unique circuits with valid attachment points at every layer", () => {
  assert.equal(wires.length, 23);
  const pairs = new Set();
  for (const w of wires) {
    pairs.add(w.from + " → " + w.to);
    for (const [stage, x, y, z] of [w.start, ...w.via, w.end]) {
      assert.ok(steps[stage]);
      assert.ok([x, y, z, y + lift[stage]].every(Number.isFinite));
    }
  }
  assert.equal(pairs.size, wires.length);
  for (let n = 1; n <= 4; n++) {
    const phases = wires.filter((w) => w.to.startsWith("M" + n + " "));
    assert.deepEqual(
      phases.map((w) => w.from),
      ["U", "V", "W"].map((p) => "ESC " + n + " · " + p),
    );
    assert.ok(pairs.has("FC · S" + n + " → ESC · IN" + n));
  }
});
