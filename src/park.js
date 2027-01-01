import * as T from "three";

// Coordinates and dimensions in metres. Box origins are at ground level.
export function park(world, floor) {
  const obstacles = [];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 2048;
  const ctx = canvas.getContext("2d");
  ctx.translate(1024, 1024);
  ctx.scale(16, 16);
  function rect(color, x, z, w, d) {
    ctx.fillStyle = color;
    ctx.fillRect(x - w / 2, z - d / 2, w, d);
  }
  let seed = 34;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const white = "#fff9e4",
    yellow = "#ffbd46";
  rect("#85b65d", 0, 0, 128, 128);
  for (let i = -64; i < 64; i += 6) rect("#80af58", i, 0, 3, 128);
  for (let i = 0; i < 42000; i++)
    rect(
      random() > 0.5 ? "#ffffff16" : "#25441415",
      random() * 128 - 64,
      random() * 128 - 64,
      0.12,
      0.08,
    );
  // Perimeter road and a six-metre practice runway.
  for (let side of [-1, 1]) {
    rect("#626b71", side * 40, 0, 6, 86);
    rect("#626b71", 0, side * 40, 86, 6);
    rect(yellow, side * 45, 0, 0.18, 90);
    rect(yellow, 0, side * 45, 90, 0.18);
    for (let n = -36; n <= 36; n += 4) {
      rect(white, side * 40, n, 0.12, 2);
      rect(white, n, side * 40, 2, 0.12);
    }
  }
  rect("#adb4b1", 18, -8, 22, 48);
  rect("#65727a", 0, 0, 6, 74);
  for (let side of [-1, 1]) {
    rect(white, side * 2.8, 0, 0.12, 74);
    for (let n = 2; n < 37; n += 2) rect(white, 0, n * side, 0.14, 1);
    for (let n = 5; n < 37; n += 5) rect(yellow, side * 2.5, -n, 0.6, 0.2);
  }
  rect("#939ea1", 0, 0, 5.4, 5.4);
  // Five-a-side pitch, 20 x 40 m.
  rect("#55995c", -21, 0, 22, 42);
  ctx.strokeStyle = white;
  ctx.lineWidth = 0.14;
  ctx.strokeRect(-31, -20, 20, 40);
  rect(white, -21, 0, 20, 0.14);
  ctx.beginPath();
  ctx.arc(-21, 0, 3, 0, Math.PI * 2);
  ctx.stroke();
  for (let side of [-1, 1]) ctx.strokeRect(-26, 20 * side, 10, -5 * side);

  const batches = new Map();
  const cube = new T.BoxGeometry(),
    crown = new T.IcosahedronGeometry(1, 0);
  const hill = new T.IcosahedronGeometry(1, 1);
  const wheel = new T.CylinderGeometry(0.33, 0.33, 0.26, 16).rotateX(
    Math.PI / 2,
  );
  function shape(color, x, y, z, w, h, d, geometry = cube) {
    if (!batches.has(geometry)) batches.set(geometry, []);
    batches
      .get(geometry)
      .push({
        color,
        matrix: new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
      });
  }
  function solid(color, x, y, z, w, h, d) {
    shape(color, x, y + h / 2, z, w, h, d);
    obstacles.push(
      new T.Box3(
        new T.Vector3(x - w / 2, y, z - d / 2),
        new T.Vector3(x + w / 2, y + h, z + d / 2),
      ),
    );
    const shade = "#24324442";
    rect(shade, x - y * 0.26, z + y * 0.33, w, d);
    for (let i = 1; i <= 6; i++)
      rect(
        "#16273910",
        x - (y + (h * i) / 6) * 0.26,
        z + (y + (h * i) / 6) * 0.33,
        w,
        d,
      );
  }
  const orange = 0xff5d16,
    cream = 0xfff9eb,
    dark = 0x284559;
  function gate(x, z, width, height, color) {
    for (const dir of [-1, 1]) {
      const px = x + (dir * (width + 0.18)) / 2;
      solid(color, px, 0, z, 0.18, height, 0.2);
      for (let y = 0.35; y < height; y += 0.65)
        shape(cream, px, y, z, 0.19, 0.23, 0.21);
    }
    solid(color, x, height, z, width + 0.36, 0.2, 0.2);
  }
  for (const distance of [10, 20, 30]) {
    gate(0, -distance, 4, 3, orange);
    const sign = document.createElement("canvas");
    sign.width = 512;
    sign.height = 128;
    const c = sign.getContext("2d");
    c.fillStyle = "#1d3347";
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = "white";
    c.font = "bold 98px Arial";
    c.textAlign = "center";
    c.fillText(distance + " m", 256, 99);
    const map = new T.CanvasTexture(sign);
    map.colorSpace = T.SRGBColorSpace;
    const board = new T.Mesh(
      new T.PlaneGeometry(1.6, 0.4),
      new T.MeshBasicMaterial({ map }),
    );
    board.position.set(0, 3.1, -distance + 0.11);
    world.add(board);
  }
  for (const side of [-1, 1]) gate(-21, side * 20, 3, 2, cream);
  // Hangars, glazed doors and a two-storey operations building.
  for (const z of [-24, -9, 6]) {
    const h = z === 6 ? 7 : 5;
    solid(0xe1dfcf, 21, 0, z, 10, h, 12);
    shape(dark, 21, h, z, 10.4, 0.25, 12.4);
    shape(orange, 15.96, h - 0.5, z, 0.15, 0.4, 12);
    for (let i = -4; i <= 4; i += 2) {
      shape(dark, 15.95, 2, z + i, 0.14, 3.95, 1.92);
      shape(0x6f9dae, 15.86, 3, z + i, 0.1, 0.65, 1.7);
      if (h === 7) shape(dark, 15.95, 5.4, z + i, 0.15, 1.3, 1.8);
    }
    for (const side of [-1, 1])
      for (let i = -3; i <= 3; i += 2)
        shape(dark, 21 + i, 2.6, z + side * 6, 1.5, 1.6, 0.1);
  }
  for (const [z, color] of [
    [-18, cream],
    [-14, orange],
    [4, 0x377ecc],
    [8, cream],
  ]) {
    rect(white, 10, z - 1.6, 5, 0.1);
    solid(color, 10, 0.22, z, 4.4, 0.75, 1.8);
    shape(dark, 10, 1.18, z, 2.55, 0.54, 1.68);
    shape(color, 10, 1.48, z, 2.6, 0.1, 1.75);
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        shape(0x202931, 10 + side * 1.4, 0.33, z + end * 0.82, 1, 1, 1, wheel);
        shape(
          0xa0a8ac,
          10 + side * 1.4,
          0.33,
          z + end * 0.85,
          0.5,
          0.5,
          0.9,
          wheel,
        );
        shape(cream, 10 + side * 2.2, 0.72, z + end * 0.55, 0.05, 0.16, 0.45);
      }
    obstacles.at(-1).min.y = 0;
    obstacles.at(-1).max.y = 1.53;
  }
  function tree(x, z) {
    const h = 4 + random() * 4;
    solid(0x855336, x, 0, z, 0.36, h * 0.56, 0.36);
    shape(0x307451, x, h * 0.62, z, 1.8, h * 0.32, 1.8, crown);
    shape(
      random() > 0.5 ? 0x559747 : 0x77ab43,
      x,
      h * 0.8,
      z,
      1.5,
      h * 0.27,
      1.5,
      crown,
    );
    obstacles.push(
      new T.Box3(
        new T.Vector3(x - 1.6, h * 0.31, z - 1.6),
        new T.Vector3(x + 1.6, h * 1.05, z + 1.6),
      ),
    );
    ctx.fillStyle = "#183b364f";
    ctx.beginPath();
    ctx.ellipse(x - 1, z + 1.5, 1.7, 2, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = -32; i <= 32; i += 8) {
    tree(-35, i);
    tree(33, i);
    if (Math.abs(i) > 5) {
      tree(i, 33);
      tree(i, -34);
    }
    if (Math.abs(i) > 4) tree(-6, i);
  }
  for (let i = 0; i < 60; i++) {
    const angle = (i * Math.PI) / 30;
    const x = Math.cos(angle),
      z = Math.sin(angle);
    shape(0x698fa4, x * 106, -7, z * 106, 22, 16 + random() * 17, 24, hill);
    shape(0x508372, x * 83, -6, z * 83, 19, 9 + random() * 10, 18, hill);
    for (let j = 0; j < 6; j++) {
      const t = angle + j * 0.0175;
      shape(
        0x3e744b,
        Math.cos(t) * 59,
        0,
        Math.sin(t) * 59,
        2.7,
        2 + random() * 4,
        2.8,
        crown,
      );
    }
    if (i % 5 === 0)
      for (let j = 0; j < 3; j++)
        shape(
          0xffffff,
          x * 66 + j * 4,
          14 + (i % 7),
          z * 66,
          6,
          2 + random() * 2,
          5,
          crown,
        );
  }
  for (const [geometry, items] of batches) {
    const mesh = new T.InstancedMesh(
      geometry,
      new T.MeshStandardMaterial({ flatShading: true }),
      items.length,
    );
    items.forEach(({ color, matrix }, i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(color));
    });
    world.add(mesh);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  floor.material.map = texture;
  floor.material.color.setHex(0xe4e4e4);
  return obstacles;
}
