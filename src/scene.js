import { park } from "./park.js";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function drone() {
  let stage = 0;
  const body = new T.Group(),
    props = [];
  const shell = 0xf5f3ea,
    black = 0x222833,
    grey = 0x515966,
    orange = 0xff5910;
  function part(parent, geometry, color, x, y, z) {
    const m = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color, roughness: 0.52 }),
    );
    m.userData.stage = stage;
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(p, color, x, y, z, w, h, d, r = 0.04) {
    return part(p, new RoundedBoxGeometry(w, h, d, 2, r), color, x, y, z);
  }
  function disc(p, color, x, y, z, r, h) {
    return part(p, new T.CylinderGeometry(r, r, h, 32), color, x, y, z);
  }
  box(body, black, 0, 0.73, 0, 1.52, 0.65, 2.92, 0.27);
  stage = 6;
  box(body, shell, 0, 1.07, 0, 1.64, 0.55, 3.08, 0.26);
  stage = 7;
  box(body, grey, 0, 1.34, 0.28, 1.14, 0.08, 1.95);
  box(body, black, 0, 1.39, 0.28, 1.08, 0.09, 1.88);
  box(body, orange, 0, 1.44, -0.38, 1.08, 0.025, 0.19);
  for (let i = -1.5; i < 2; i++)
    box(body, 0x38efa5, i * 0.13, 1.44, 0.87, 0.07, 0.02, 0.12);
  stage = 6;
  for (let i = -2; i <= 2; i++)
    box(body, black, i * 0.15, 1.34, -1.04, 0.07, 0.023, 0.33);
  stage = 5;
  // Gimbal and camera glass
  box(body, grey, 0, 0.54, -1.44, 0.93, 0.78, 0.78, 0.2);
  for (const [z, r, color] of [
    [-1.82, 0.35, black],
    [-1.9, 0.29, grey],
    [-1.97, 0.25, 0x09121d],
    [-2.02, 0.16, 0x184370],
  ]) {
    disc(body, color, 0, 0.55, z, r, 0.1).rotation.x = Math.PI / 2;
  }
  for (const x of [-1, 1]) {
    stage = 6;
    disc(body, black, x * 0.55, 1.06, -1.5, 0.12, 0.08).rotation.x =
      Math.PI / 2;
    for (const z of [-1, 1]) {
      stage = 1;
      const arm = new T.Group();
      body.add(arm);
      arm.position.set(0.53 * x, 0.79, 0.72 * z);
      arm.rotation.y = Math.atan2(1.66 * x, 1.28 * z);
      box(arm, black, 0, 0, 1, 0.43, 0.33, 2.23, 0.14);
      box(arm, shell, 0, 0.13, 1, 0.44, 0.18, 2.1, 0.08);
      box(arm, orange, 0, 0.14, 1.59, 0.45, 0.19, 0.23);
      const mount = new T.Group();
      arm.add(mount);
      mount.position.z = 2.1;
      for (const [y, r, h, color] of [
        [-0.48, 0.135, 0.59, black],
        [-0.73, 0.18, 0.12, grey],
        [-0.21, 0.27, 0.1, z < 0 ? 0xff3922 : 0x00ee99],
        [0, 0.32, 0.36, shell],
        [0.29, 0.31, 0.28, black],
        [0.46, 0.29, 0.09, orange],
        [0.56, 0.24, 0.12, grey],
      ]) {
        stage = y > 0 ? 2 : 1;
        disc(mount, color, 0, y, 0, r, h).userData.motor = props.length + 1;
      }
      stage = 8;
      const rotor = new T.Group();
      mount.add(rotor);
      rotor.position.y = 0.68;
      rotor.rotation.y = x * z * 0.8;
      props.push(rotor);
      disc(rotor, black, 0, 0, 0, 0.21, 0.15);
      disc(rotor, grey, 0, 0.09, 0, 0.1, 0.05);
      for (const sign of [-1, 1]) {
        const blade = new T.Group();
        blade.rotation.y = (sign * Math.PI) / 2;
        rotor.add(blade);
        const shape = new T.Shape();
        shape.moveTo(0, -0.08);
        shape.lineTo(1.2, -0.16);
        shape.lineTo(1.68, -0.06);
        shape.lineTo(1.65, 0.13);
        shape.lineTo(0.76, 0.22);
        shape.lineTo(0, 0.08);
        const wing = part(
          blade,
          new T.ExtrudeGeometry(shape, { depth: 0.044, bevelEnabled: false }),
          black,
          0,
          0,
          0,
        );
        wing.rotation.x = Math.PI / 2;
        box(blade, orange, 1.51, 0.025, 0.038, 0.12, 0.023, 0.244, 0.01);
      }
    }
  }
  return { body, props };
}

export function scene(stage) {
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(39, 1, 0.015, 180);
  world.background = new T.Color(0x99d5fc);
  world.fog = new T.Fog(0xcde9f6, 32, 140);
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  stage.prepend(renderer.domElement);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enablePan = false;
  orbit.maxPolarAngle = Math.PI * 0.48;
  orbit.minDistance = 0.58;
  orbit.maxDistance = 28;
  let last = -1;
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    last = -1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }).observe(stage);
  world.add(new T.HemisphereLight(0xffffff, 0xffefdd, 1.85));
  const sun = new T.DirectionalLight(0xfffafa, 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -2,
    right: 2,
    top: 2,
    bottom: -2,
    near: 0.1,
    far: 60,
  });
  sun.shadow.bias = -0.00008;
  sun.shadow.normalBias = 0.001;
  sun.shadow.radius = 4;
  world.add(sun, sun.target);
  const floor = new T.Mesh(
    new T.PlaneGeometry(128, 128),
    new T.MeshStandardMaterial({ color: 0xbcbab4 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  world.add(floor);
  const obstacles = park(world, floor);
  const art = document.createElement("canvas");
  art.width = art.height = 1024;
  const ctx = art.getContext("2d");
  ctx.translate(512, 512);
  ctx.fillStyle = "#faf9f5";
  ctx.beginPath();
  ctx.arc(0, 0, 505, 0, 7);
  ctx.fill();
  ctx.strokeStyle = "#e2652a";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 482, 0, 7);
  ctx.stroke();
  ctx.fillStyle = "#e2652a";
  ctx.font = "bold 440px Arial";
  ctx.textAlign = "center";
  ctx.fillText("H", 0, 160);
  for (let i = 0; i < 48; i++) {
    ctx.fillRect(-4, 420, 8, i % 4 ? 18 : 55);
    ctx.rotate(Math.PI / 24);
  }
  const texture = new T.CanvasTexture(art);
  texture.colorSpace = T.SRGBColorSpace;
  const pad = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ map: texture, alphaTest: 0.5 }),
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.001;
  world.add(pad);
  const shadow = new T.Mesh(
    floor.geometry,
    new T.ShadowMaterial({ opacity: 0.32 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.0015;
  shadow.receiveShadow = true;
  floor.receiveShadow = false;
  world.add(shadow);
  const { body, props } = drone();
  body.scale.setScalar(0.1);
  world.add(body);
  const offset = new T.Vector3();
  const ray = new T.Ray(),
    hit = new T.Vector3();
  function render(s, view, dt) {
    if (last !== view) {
      camera.fov = [39, 60, 52, 83][view];
      camera.updateProjectionMatrix();
    }
    body.visible = view !== 3;
    const a = Math.sin(s.yaw),
      b = Math.cos(s.yaw);
    body.position.set(s.x, s.y + 0.003, s.z);
    body.rotation.set(
      -(a * s.vx - b * s.vz) * 0.045,
      -s.yaw,
      -(b * s.vx + a * s.vz) * 0.045,
      "YXZ",
    );
    if (s.mode !== "ground")
      props.forEach(
        (p, i) => (p.rotation.y += dt * 47 * (i === 1 || i === 2 ? -1 : 1)),
      );
    sun.target.position.copy(body.position);
    sun.position.set(s.x + 7, s.y + 27, s.z - 9);
    offset.subVectors(camera.position, orbit.target);
    orbit.target.copy(body.position).y += 0.09;
    orbit.enabled = view === 0;
    if (view === 0 && last !== view)
      offset
        .set(0.83, 0.79, -1.02)
        .multiplyScalar(Math.max(1, 1.04 / camera.aspect));
    if (view === 1)
      offset
        .set(-a * 1.45, 0.48, b * 1.45)
        .multiplyScalar(Math.max(1, 0.88 / camera.aspect));
    if (view === 2) offset.set(0, Math.max(6, s.y * 0.6), 0.001);
    if (view === 3) {
      camera.position.copy(orbit.target);
      camera.rotation.set(
        -0.075 - (a * s.vx - b * s.vz) * 0.012,
        -s.yaw,
        -(b * s.vx + a * s.vz) * 0.03,
        "YXZ",
      );
    } else {
      if (view === 1 || view === 2) {
        ray.origin.copy(orbit.target);
        ray.direction.copy(offset).normalize();
        for (const box of obstacles) {
          if (ray.intersectBox(box, hit)) {
            const distance = hit.distanceTo(ray.origin) - 0.06;
            if (distance < offset.length())
              offset.setLength(Math.max(0.04, distance));
          }
        }
        body.visible = offset.length() > 0.45;
      }
      camera.position.copy(orbit.target).add(offset);
      if (view === 0) orbit.update();
      else if (view === 1)
        camera.lookAt(orbit.target.x, orbit.target.y + 0.21, orbit.target.z);
      else camera.lookAt(orbit.target);
    }
    last = view;
    renderer.render(world, camera);
    return view === 3 ? -s.yaw : Math.atan2(offset.x, offset.z);
  }
  return { render, obstacles };
}
