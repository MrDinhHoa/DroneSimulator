import { workshop } from "./workshop.js";
import {
  createIcons,
  Drone,
  Wrench,
  Cable,
  Gamepad2,
  PanelRight,
  Maximize,
  Box,
  Video,
  Scan,
  RotateCcw,
  ArrowUpFromLine,
  OctagonPause,
  Activity,
  SlidersHorizontal,
} from "lucide";
import { initial, step, toggle, brake, gamepad } from "./flight.js";
import { scene } from "./scene.js";
createIcons({
  icons: {
    Drone,
    Wrench,
    Cable,
    Gamepad2,
    PanelRight,
    Maximize,
    Box,
    Video,
    Scan,
    RotateCcw,
    ArrowUpFromLine,
    OctagonPause,
    Activity,
    SlidersHorizontal,
  },
});
const $ = (q) => document.querySelector(q);
const { render, obstacles } = scene($("#stage"));
let s = initial(),
  view = 0;
const keys = new Set();
const sticks = [0, 0, 0, 0];
const views = document.querySelectorAll("[data-view]");
function setView(n) {
  view = n;
  views.forEach((el, i) => el.classList.toggle("active", i === n));
  $("#hint").textContent = [
    "Kéo để xoay · Cuộn để thu phóng",
    "Sân 90 × 90 m · Cổng rộng 4 m, cao 3 m",
    "Phía trên là hướng Bắc",
    "FPV · Camera trên drone",
  ][n];
}
views.forEach((el, i) => (el.onclick = () => setView(i)));
setView(1);
const narrow = matchMedia("(max-width:820px)");
let mode = "fly",
  showShop;
function layout() {
  for (const side of document.querySelectorAll("aside"))
    side.hidden = narrow.matches;
}
layout();
narrow.onchange = layout;
$("#panel").onclick = () => {
  const side = $("main:not([hidden]) aside");
  side.hidden = !side.hidden;
};
const modes = document.querySelectorAll("[data-mode]");
function changeMode(next) {
  mode = next;
  keys.clear();
  sticks.fill(0);
  for (const btn of modes)
    btn.classList.toggle("active", btn.dataset.mode === mode);
  $("#flight").hidden = mode !== "fly";
  $("#shop").hidden = mode === "fly";
  layout();
  if (mode !== "fly") {
    showShop ??= workshop();
    showShop(mode);
  }
}
for (const btn of modes) btn.onclick = () => changeMode(btn.dataset.mode);
const requested = new URLSearchParams(location.search).get("xem");
if (["build", "wiring"].includes(requested)) changeMode(requested);
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
$("#reset").onclick = () => {
  s = initial();
  setView(1);
};
$("#fly").onclick = () => toggle(s);
$("#stop").onclick = () => brake(s);
const tabs = document.querySelectorAll(".tabs button");
function guide(n) {
  tabs.forEach((el, i) => el.classList.toggle("active", i === n));
  const rows = [
    ["Di chuyển", "Cần trái", "W A S D"],
    ["Xoay thân", "Cần phải ↔", "Q / E"],
    ["Nâng / hạ", "Cần phải ↕", "↑ / ↓"],
    ["Cất / hạ cánh", "A", "F"],
    ["Phanh giữ vị trí", "B", "Space"],
    ["Đổi góc nhìn", "Y", "C"],
  ];
  $("#guide").innerHTML = rows
    .map(
      (row) => '<div class="row">' + row[0] + "<b>" + row[n + 1] + "</b></div>",
    )
    .join("");
  $("#help").textContent = n
    ? "Chọn góc Sau drone để lái theo hướng nhìn."
    : "Kết nối tay cầm Xbox 360 rồi nhấn một nút để trình duyệt nhận thiết bị.";
}
tabs.forEach((el, i) => (el.onclick = () => guide(i)));
guide(0);
onkeydown = (e) => {
  if (mode !== "fly") return;
  if (e.code === "Space" || e.code.startsWith("Arrow")) e.preventDefault();
  keys.add(e.code);
  if (e.repeat) return;
  if (e.code === "KeyF") toggle(s);
  if (e.code === "KeyC") setView((view + 1) % views.length);
};
onkeyup = (e) => keys.delete(e.code);
document.querySelectorAll("#sticks div").forEach((el, i) => {
  function move(e) {
    if (!el.hasPointerCapture(e.pointerId)) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - 50,
      y = e.clientY - rect.top - 50;
    const scale = Math.max(31, Math.hypot(x, y));
    sticks[i * 2] = x / scale;
    sticks[i * 2 + 1] = -y / scale;
    el.firstChild.style.transform =
      "translate(" + (31 * x) / scale + "px," + (31 * y) / scale + "px)";
  }
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    move(e);
  };
  el.onpointermove = move;
  el.onlostpointercapture = () => {
    sticks[i * 2] = sticks[i * 2 + 1] = 0;
    el.firstChild.style.transform = "";
  };
});
onblur = () => {
  keys.clear();
  sticks.fill(0);
  brake(s);
};
const key = (k) => Number(keys.has(k));
const clamp = (x) => Math.max(-1, Math.min(1, x));
let previous = {},
  last = performance.now(),
  connected = false;
function frame(now) {
  const dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  let pad;
  try {
    pad = Array.from(navigator.getGamepads?.() || []).find(
      (p) =>
        p?.connected &&
        p.axes.length >= 4 &&
        (p.mapping === "standard" || /xbox|xinput/i.test(p.id)),
    );
  } catch {} // Gamepad API can be blocked in embedded pages.
  if (connected !== !!pad) {
    connected = !!pad;
    if (!pad) brake(s);
    $("#pad").classList.toggle("connected", connected);
    $("#pad span").textContent =
      "Xbox 360 · " + (connected ? "Đã kết nối" : "Chưa kết nối");
  }
  const g = pad ? gamepad(pad) : {};
  if (mode !== "fly") {
    previous = g;
    requestAnimationFrame(frame);
    return;
  }
  if (document.hasFocus()) {
    if (g.fly && !previous.fly) toggle(s);
    if (g.camera && !previous.camera) setView((view + 1) % views.length);
    step(
      s,
      {
        right: clamp(key("KeyD") - key("KeyA") + sticks[0] + (g.right || 0)),
        forward: clamp(
          key("KeyW") - key("KeyS") + sticks[1] + (g.forward || 0),
        ),
        turn: clamp(key("KeyE") - key("KeyQ") + sticks[2] + (g.turn || 0)),
        up: clamp(key("ArrowUp") - key("ArrowDown") + sticks[3] + (g.up || 0)),
        brake: g.brake || key("Space"),
      },
      dt,
      obstacles,
    );
  }
  previous = g;
  const angle = render(s, view, dt);
  $("#compass").style.transform = "rotate(" + angle + "rad)";
  $("#alt").textContent = s.y.toFixed(1);
  $("#speed").textContent = Math.hypot(s.vx, s.vy, s.vz).toFixed(1);
  $("#distance").textContent = Math.hypot(s.x, s.z).toFixed(1);
  $("#yaw").textContent =
    ((Math.round((s.yaw * 180) / Math.PI) % views.length60) + 360) %
    views.length60;
  $("#state").textContent = s.contact
    ? "Chạm vật cản"
    : {
        ground: "Sẵn sàng",
        manual: "Đang bay",
        landing: "Đang hạ cánh",
        takeoff: "Đang cất cánh",
      }[s.mode];
  $("#fly span").textContent =
    s.mode === "ground"
      ? "Cất cánh"
      : s.mode === "landing"
        ? "Hủy hạ cánh"
        : "Hạ cánh";
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
