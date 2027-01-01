import test from "node:test";
import assert from "node:assert/strict";
import { initial, step, gamepad, toggle } from "../src/flight.js";

const idle = { right: 0, forward: 0, turn: 0, up: 0 };
function run(s, input = {}, frames = 120) {
  for (let i = 0; i < frames; i++) step(s, { ...idle, ...input }, 1 / 60);
}
function airborne() {
  const s = initial();
  toggle(s);
  run(s);
  return s;
}

test("Xbox axes, dead zone and A/B/Y buttons", () => {
  const pad = { axes: [0.1, -0.08, 0.14, 0], buttons: [] };
  const zero = gamepad(pad);
  for (const key of Object.keys(idle)) assert.equal(Math.abs(zero[key]), 0);
  pad.axes = [1, -1, -1, -1];
  pad.buttons = [{ pressed: true }, { pressed: true }, {}, { pressed: true }];
  assert.deepEqual(gamepad(pad), {
    right: 1,
    forward: 1,
    turn: -1,
    up: 1,
    fly: true,
    brake: true,
    camera: true,
  });
});

test("ground lock, takeoff, hover, landing", () => {
  const s = initial();
  run(s, { forward: 1, up: 1 });
  assert.deepEqual(s, initial());
  toggle(s);
  run(s);
  assert.equal(s.y, 1.5);
  assert.equal(s.mode, "manual");
  toggle(s);
  run(s);
  assert.deepEqual(s, initial());
});

test("forward follows heading and brake overrides sticks", () => {
  const s = airborne();
  s.yaw = Math.PI / 2;
  run(s, { forward: 1 });
  assert.ok(s.x > 8 && Math.abs(s.z) < 1e-8);
  const x = s.x;
  run(s, { brake: true, forward: 1, up: 1 });
  assert.equal(s.x, x);
  assert.equal(s.vx, 0);
  assert.equal(s.y, 1.5);
});

test("altitude and field limits", () => {
  const s = airborne();
  run(s, { up: 1, forward: 1 }, 900);
  assert.equal(s.y, 20);
  assert.equal(s.z, -45);
  run(s, { up: -1 }, 900);
  assert.equal(s.y, 0.1);
});
