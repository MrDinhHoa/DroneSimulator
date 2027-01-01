import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { drone } from "./scene.js";
import { steps, lift, wires } from "./guide.js";

export function workshop() {
  const $ = (q) => document.querySelector(q);
  const stage = $("#bench");
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement;
  stage.append(canvas);
  const world = new T.Scene();
  world.background = new T.Color(0xf0f2f3);
  const grid = new T.GridHelper(30, 60, 0xc7cfd4, 0xdbe1e5);
  grid.position.y = -0.08;
  world.add(grid, new T.HemisphereLight(0xffffff, 0xe2dacf, 2));
  const sun = new T.DirectionalLight(0xffffff, 2);
  sun.position.set(5, 9, -4);
  world.add(sun);
  const camera = new T.PerspectiveCamera(36, 1, 0.02, 120);
  const orbit = new OrbitControls(camera, canvas);
  orbit.minDistance = 1;
  orbit.maxDistance = 32;
  orbit.maxPolarAngle = Math.PI * 0.54;
  const draw = () => renderer.render(world, camera);
  orbit.addEventListener("change", draw);
  const groups = steps.map(() => new T.Group());
  world.add(...groups);
  const { body } = drone();
  const parts = [];
  body.traverse((m) => {
    if (m.isMesh) parts.push(m);
  });
  for (const mesh of parts) groups[mesh.userData.stage].attach(mesh);

  function component(index, geometry, color, x, y, z) {
    const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color }));
    mesh.position.set(x, y, z);
    mesh.userData.stage = index;
    groups[index].add(mesh);
    return mesh;
  }
  for (const i of [3, 4]) {
    const y = i === 3 ? 1.1 : 1.24;
    component(
      i,
      new T.BoxGeometry(i === 3 ? 1.29 : 1, 0.06, i === 3 ? 1.9 : 1.2),
      i === 3 ? 0x164637 : 0x127f86,
      0,
      y,
      0,
    );
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        component(
          i,
          new T.CylinderGeometry(0.038, 0.038, 0.12, 12),
          0xc49744,
          x * 0.39,
          y,
          z * 0.39,
        );
        component(
          i,
          new T.BoxGeometry(0.2, 0.06, 0.26),
          0x243341,
          x * 0.19,
          y + 0.05,
          z * 0.2,
        );
      }
  }
  const cables = wires.map((wire, index) => {
    for (const [i, x, y, z] of [wire.start, wire.end])
      component(i, new T.SphereGeometry(0.047, 12, 8), 0xffc644, x, y, z);
    const mesh = new T.Mesh(
      new T.BufferGeometry(),
      new T.MeshStandardMaterial({ color: wire.color }),
    );
    mesh.userData.wire = index;
    world.add(mesh);
    return mesh;
  });
  let wiring = false,
    step = 0,
    selected = -1,
    filter = "Tất cả",
    top = false;
  const slider = $("#spread input");
  const shown = () =>
    wires
      .map((w, i) => i)
      .filter(
        (i) =>
          filter === "Tất cả" ||
          wires[i].group === filter ||
          (filter === "GND" && wires[i].to.includes("GND")) ||
          (filter === "GND" && wires[i].to === "ESC · B−"),
      );
  function fit() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const size = wiring ? 8 : step === 0 ? 4 : step === 8 ? 10 : 8;
    orbit.target.set(0, top ? 0 : 1 + Number(slider.value) * 0.013, 0);
    camera.position
      .set(...(top ? [0, 1, 0.0001] : [0.63, 0.72, -1]))
      .setLength((size * 1.65) / Math.min(1, camera.aspect))
      .add(orbit.target);
    orbit.update();
    draw();
  }
  new ResizeObserver(fit).observe(stage);
  $("#iso").onclick = () => {
    top = false;
    fit();
  };
  $("#topView").onclick = () => {
    top = true;
    fit();
  };
  const layers = document.querySelectorAll("#layers input");
  function visibility() {
    groups.forEach((group, i) => {
      const layer = Array.from(layers).find(
        (el) => Number(el.value) === (i === 0 ? 1 : i),
      );
      group.visible = wiring
        ? i !== 6 && i !== 8 && (layer?.checked ?? true)
        : i <= step;
    });
  }
  for (const el of layers)
    el.onchange = () => {
      visibility();
      draw();
    };
  function geometry() {
    visibility();
    const amount = Number(slider.value) / 100;
    groups.forEach((group, i) => {
      group.position.y = amount * lift[i];
      for (const part of group.children)
        part.material.emissive.setHex(!wiring && step === i ? 0x532000 : 0);
    });
    const point = ([i, x, y, z]) =>
      new T.Vector3(x, y + groups[i].position.y, z);
    wires.forEach((wire, i) => {
      const mesh = cables[i];
      const route = [wire.start, ...wire.via, wire.end].map(point);
      mesh.geometry.dispose();
      mesh.geometry = new T.TubeGeometry(
        new T.CatmullRomCurve3(route),
        30,
        wire.group === "Nguồn" ? 0.035 : 0.024,
        8,
        false,
      );
    });
  }
  const menu = $("#parts");
  function update() {
    const ids = shown();
    const chosen = wires[selected];
    const index = wiring ? ids.indexOf(selected) : step;
    const total = wiring ? ids.length : steps.length;
    $("#prev").disabled = index <= (wiring ? -1 : 0);
    $("#next").disabled = index === total - 1;
    $("#count").textContent =
      index < 0 ? total + " dây" : index + 1 + " / " + total;
    $("#caption").textContent = wiring
      ? "Đi dây · " + filter
      : "Lắp ráp · Bước " + (step + 1);
    $("#instructions b").textContent = wiring
      ? chosen
        ? chosen.from + " → " + chosen.to
        : "Sơ đồ dây 3D · " + total + " dây"
      : steps[step][0];
    $("#instructions p").textContent = wiring
      ? (chosen
          ? "Chọn lại dây để xem cả nhóm. "
          : "Bấm dây hoặc linh kiện để xem kết nối. ") +
        "Mô hình minh họa, cần đối chiếu sơ đồ chân thực tế."
      : steps[step][1];
    cables.forEach((mesh, i) => {
      const wire = wires[i];
      mesh.visible = wiring
        ? ids.includes(i)
        : Math.max(wire.start[0], wire.end[0]) <= step;
      const muted = wiring && selected !== -1 && i !== selected;
      mesh.material.transparent = muted;
      mesh.material.opacity = muted ? 0.1 : 1;
      mesh.material.depthWrite = !muted;
      mesh.material.depthTest = !(wiring && i === selected);
      mesh.renderOrder = wiring && i === selected ? 2 : 0;
    });
    menu.replaceChildren();
    const rows = wiring ? [-1, ...ids] : steps.map((_, i) => i);
    rows.forEach((i) => {
      const button = document.createElement("button");
      button.classList.toggle("active", i === (wiring ? selected : step));
      if (wiring && i >= 0) {
        const swatch = document.createElement("span");
        swatch.style.background = wires[i].color;
        button.append(swatch, wires[i].from + " → " + wires[i].to);
      } else
        button.textContent = wiring
          ? "Xem cả nhóm"
          : i + 1 + ". " + steps[i][0];
      button.onclick = () => choose(i);
      menu.append(button);
    });
    const active = menu.querySelector(".active");
    if (active) active.scrollIntoView({ block: "nearest" });
    draw();
  }
  function choose(i) {
    if (wiring) selected = selected === i ? -1 : i;
    else {
      const resize = step === 0 || i === 0 || step === 8 || i === 8;
      step = i;
      geometry();
      if (resize) fit();
    }
    update();
    if (matchMedia("(max-width:820px)").matches) $("#shop aside").hidden = true;
  }
  function move(delta) {
    const ids = shown();
    choose(wiring ? (ids[ids.indexOf(selected) + delta] ?? -1) : step + delta);
  }
  $("#prev").onclick = () => move(-1);
  $("#next").onclick = () => move(1);
  slider.oninput = () => {
    geometry();
    draw();
  };
  function setFilter(name) {
    filter = name;
    selected = -1;
    for (const btn of $("#filters").children)
      btn.classList.toggle("active", btn.textContent === filter);
    update();
  }
  for (const name of ["Tất cả", ...new Set(wires.map((w) => w.group)), "GND"]) {
    const btn = document.createElement("button");
    btn.textContent = name;
    btn.onclick = () => setFilter(name);
    $("#filters").append(btn);
  }
  const ray = new T.Raycaster();
  let down;
  canvas.addEventListener(
    "pointerdown",
    (e) => (down = [e.clientX, e.clientY]),
  );
  canvas.addEventListener("click", (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5)
      return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - r.left)) / r.width - 1,
        1 - (2 * (e.clientY - r.top)) / r.height,
      ),
      camera,
    );
    const hit = ray.intersectObjects(
      [...groups, ...cables].filter((m) => m.visible),
    )[0]?.object;
    if (!hit) {
      if (wiring) choose(-1);
      return;
    }
    const { stage, wire, motor } = hit.userData;
    if (!wiring) {
      if (stage != null) choose(stage);
      return;
    }
    if (wire != null) {
      choose(wire);
      return;
    }
    const connected = (w) =>
      motor
        ? w.to.startsWith("M" + motor + " ")
        : w.start[0] === stage || w.end[0] === stage;
    const matches = wires.map((w, i) => i).filter((i) => connected(wires[i]));
    if (!matches.length) return;
    if (filter !== "Tất cả") setFilter("Tất cả");
    choose(matches[(matches.indexOf(selected) + 1) % matches.length]);
  });
  return (mode) => {
    wiring = mode === "wiring";
    $("#filters").hidden = !wiring;
    $("#layers").hidden = !wiring;
    $("#listTitle").textContent = wiring ? "Danh sách dây" : "Trình tự lắp ráp";
    geometry();
    fit();
    setFilter(filter);
  };
}
