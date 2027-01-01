export function initial() {
  return {
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    contact: false,
    mode: "ground",
  };
}

function axis(v = 0) {
  return (Math.sign(v) * Math.max(0, Math.abs(v) - 0.15)) / 0.85;
}

export function gamepad(pad) {
  const [right, back, turn, down] = pad.axes.map(axis);
  const pressed = (i) => !!pad.buttons[i]?.pressed;
  return {
    right,
    forward: -back,
    turn,
    up: -down,
    fly: pressed(0),
    brake: pressed(1),
    camera: pressed(3),
  };
}

// Whole degrees clockwise from north, 0 to 359.
export function heading(yaw) {
  return ((Math.round((yaw * 180) / Math.PI) % 360) + 360) % 360;
}

export function brake(s) {
  s.mode = s.y ? "manual" : "ground";
  s.vx = s.vy = s.vz = 0;
}

export function toggle(s) {
  const next =
    s.mode === "ground"
      ? "takeoff"
      : s.mode === "landing"
        ? "manual"
        : "landing";
  brake(s);
  s.mode = next;
}

// Metres, seconds. Heading increases clockwise from north (-Z).
// Conservative rotor envelope. Resolve each axis separately to slide along walls.
function blocked(s, obstacles) {
  return obstacles.some(
    ({ min, max }) =>
      s.x + 0.4 > min.x &&
      s.x - 0.4 < max.x &&
      s.z + 0.4 > min.z &&
      s.z - 0.4 < max.z &&
      s.y + 0.19 > min.y &&
      s.y < max.y,
  );
}
export function step(s, c, dt, obstacles = []) {
  s.contact = false;
  if (c.brake) brake(s);
  if (c.brake || s.mode === "ground") return;
  if (s.mode === "takeoff") {
    s.vy = 1;
    const old = s.y;
    s.y = Math.min(1.5, s.y + dt);
    if (blocked(s, obstacles)) {
      s.y = old;
      brake(s);
      s.contact = true;
    }
    if (s.y === 1.5) brake(s);
    return;
  }
  if (s.mode === "landing") {
    s.vy = -1;
    const old = s.y;
    s.y = Math.max(0, s.y - dt);
    if (blocked(s, obstacles)) {
      s.y = old;
      brake(s);
      s.contact = true;
    }
    if (!s.y) brake(s);
    return;
  }
  s.yaw += c.turn * 2 * dt;
  const a = Math.sin(s.yaw),
    b = Math.cos(s.yaw);
  const speed = 5 / Math.max(1, Math.hypot(c.forward, c.right));
  const gain = 1 - Math.exp(-5 * dt);
  s.vx += gain * (speed * (c.right * b + c.forward * a) - s.vx);
  s.vz += gain * (speed * (c.right * a - c.forward * b) - s.vz);
  s.vy += gain * (c.up * 2 - s.vy);
  for (const [key, min, max] of [
    ["x", -45, 45],
    ["z", -45, 45],
    ["y", 0.1, 20],
  ]) {
    const old = s[key];
    s[key] += s["v" + key] * dt;
    if (blocked(s, obstacles)) {
      s[key] = old;
      s["v" + key] = 0;
      s.contact = true;
    }
    if (s[key] < min || s[key] > max) {
      s[key] = Math.max(min, Math.min(max, s[key]));
      s["v" + key] = 0;
    }
  }
}
