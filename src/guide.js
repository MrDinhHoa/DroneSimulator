// Part indices match the assembly stages in drone(). Local units are 100 mm.
export const steps = [
  [
    "Đế thân",
    "Đặt khung giữa lên mặt phẳng. Đầu hẹp có camera hướng về phía trước.",
  ],
  [
    "Tay đòn và chân đáp",
    "Gắn bốn tay theo hình chữ X. Hai đèn đỏ ở phía trước, hai đèn xanh ở phía sau.",
  ],
  ["Bốn động cơ", "Cố định động cơ lên bệ ở đầu tay đòn. Chưa lắp cánh quạt."],
  [
    "Điều tốc 4 trong 1",
    "Đặt mạch ESC lên đế cách điện. Mỗi động cơ nhận ba dây pha từ một góc mạch.",
  ],
  [
    "Bộ điều khiển bay",
    "Đặt mạch FC trên ESC. Ghép bốn kênh điều khiển theo số động cơ, nguồn ổn áp và mát chung.",
  ],
  [
    "Camera phía trước",
    "Đặt camera ở mũi, ống kính hướng ra ngoài. Xem ba đường nguồn, mát và video trong Đi dây.",
  ],
  [
    "Nắp bảo vệ",
    "Kiểm tra đường dây dọc các tay đòn. Đóng nắp khi không còn dây vướng mép vỏ.",
  ],
  [
    "Cụm pin",
    "Cố định pin phía trên thân. Trong mô hình, hai cực nguồn nối với ESC. Giữ pin thật ngắt kết nối khi lắp.",
  ],
  [
    "Cánh quạt",
    "Lắp hai cặp cánh đối chéo sau cùng khi đã ngắt nguồn. Kéo Tách lớp về 0 để xem toàn bộ drone.",
  ],
];
export const lift = [0, 0, 0.35, 0.95, 1.9, 0.25, 3, 4, 2.3];
export const wires = [];
function wire(group, from, to, color, start, end, via = []) {
  wires.push({ group, from, to, color, start, end, via });
}
// Endpoints are [stage, x, y, z]. The three motor phases follow each arm.
for (const [i, [x, z, name]] of [
  [-1, -1, "trước trái"],
  [-1, 1, "sau trái"],
  [1, -1, "trước phải"],
  [1, 1, "sau phải"],
].entries()) {
  const n = i + 1;
  for (const [j, color] of ["#e64a22", "#f5b400", "#2464eb"].entries()) {
    const offset = (j - 1) * 0.092,
      phase = "UVW"[j];
    wire(
      "Động cơ",
      "ESC " + n + " · " + phase,
      "M" + n + " " + name + " · " + phase,
      color,
      [3, x * 0.56, 1.14, z * 0.75 + offset],
      [2, x * 2.08, 1.18, z * 1.91 + offset],
      [
        [1, x * 0.85, 1.1, z * 0.97 + offset],
        [1, x * 1.86, 1.1, z * 1.75 + offset],
      ],
    );
  }
  wire(
    "Tín hiệu",
    "FC · S" + n,
    "ESC · IN" + n,
    "#9850d9",
    [4, x * 0.45, 1.28, z * 0.49],
    [3, x * 0.58, 1.14, z * 0.46],
  );
}
for (const [i, color] of ["#dc213a", "#202738"].entries()) {
  const x = i ? 0.21 : -0.21;
  const label = i ? "GND" : "5 V";
  wire(
    "Nguồn",
    i ? "Pin −" : "Pin +",
    i ? "ESC · B−" : "ESC · B+",
    color,
    [7, x, 1.41, 1.19],
    [3, x, 1.14, 0.88],
    [
      [7, x, 1.38, 1.67],
      [3, x, 1.14, 1.66],
    ],
  );
  wire(
    "Nguồn",
    i ? "ESC · GND" : "BEC · 5 V",
    "FC · " + label,
    color,
    [3, x, 1.14, 0.74],
    [4, x, 1.28, 0.55],
  );
}
for (const [i, label] of ["5 V", "GND", "Video"].entries()) {
  const x = (i - 1) * 0.22;
  wire(
    "Camera",
    "FC · " + (i === 2 ? "CAM" : label),
    "Camera · " + label,
    ["#dc213a", "#202738", "#159677"][i],
    [4, x, 1.28, -0.55],
    [5, x, 0.93, -1.37],
    [[4, x, 1.29, -1.12]],
  );
}
