import { SetDesign, brass, oak } from "./kit";
import { display } from "./interior";
import { pot, lamp } from "./shell";
const half = Math.PI / 2;
export function pub(s: SetDesign) {
  const trim = 0x102f28,
    leather = 0x702e42,
    cream = 0xffde8a;
  function stool(x: number, z: number) {
    s.shadow(x, z, 1.2, 1.2);
    s.cylinder(x, 0.06, z, 0.29, 0.08, trim);
    s.cylinder(x, 0.42, z, 0.07, 0.8, brass, s.gloss);
    s.ring(x, 0.28, z, 0.235, 0.018, brass, s.gloss, half);
    s.cylinder(x, 0.81, z, 0.264, 0.11, brass, s.gloss);
    s.cylinder(x, 0.878, z, 0.27, 0.1, leather, s.gloss);
    s.block(x, z, 0.46, 0.46);
  }
  function pint(x: number, z: number, y: number) {
    s.cylinder(x, y + 0.115, z, 0.07, 0.22, 0xd36c16, s.gloss);
    s.cylinder(x, y + 0.22, z, 0.074, 0.035, 0xffe9be);
    s.cylinder(x, y + 0.012, z, 0.071, 0.02, brass, s.gloss);
    s.ring(x, y + 0.245, z, 0.068, 0.006, 0xffebb0, s.gloss, half);
  }
  for (let j = -4; j <= 4; j++)
    s.box(j, 2.36, -4.61, 0.95, 3.3, 0.2, trim, s.wood);
  for (const x of [-4.17, -1.87, 1.87, 4.17]) {
    s.box(x, 2.12, -4.34, 0.15, 3.55, 0.42, oak, s.wood);
    for (const y of [0.85, 3.31, 3.77])
      s.box(x, y, -4.34, 0.32, 0.145, 0.56, brass, s.gloss);
  }
  for (const y of [1.02, 1.61, 2.2, 2.79, 3.38]) {
    s.box(0, y, -4.28, 8.42, 0.083, 0.62, oak, s.wood);
    s.box(0, y + 0.052, -4.04, 8.42, 0.025, 0.052, cream, s.light);
    for (let j = -18; j <= 18; j++) {
      if ((y > 1.7 && Math.abs(j) < 9) || Math.abs(j) === 8 || s.rand() < 0.09)
        continue;
      const x = j * 0.216,
        h = 0.19 + s.rand() * 0.11,
        z = -4.18 + s.rand() * 0.08;
      const col = [0x14734a, 0x91390d, 0x4c221a, 0xd37224, 0x173a42][
        Math.floor(s.rand() * 5)
      ];
      s.cylinder(x, y + 0.05 + h / 2, z, 0.073, h, col, s.gloss);
      s.cylinder(x, y + 0.11 + h, z, 0.029, 0.14, col, s.gloss);
      s.cylinder(x, y + 0.18 + h, z, 0.033, 0.044, brass);
      s.cylinder(
        x,
        y + 0.052 + h / 2,
        z,
        0.074,
        0.104,
        s.rand() < 0.56 ? 0xffeac3 : 0xdc5756,
      );
      s.cylinder(x, y + 0.053 + h / 2, z, 0.076, 0.027, col);
    }
  }
  // Oxblood enamel, cream lettering and a backlit green frame.
  s.box(0, 3.072, -3.998, 3.79, 1.075, 0.17, 0x092f28);
  s.wall(0, 3.072, -3.902, 3.67, 0.988, (c, w, h) => {
    c.fillStyle = "#702d42";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#e0b99c";
    c.lineWidth = 3;
    c.strokeRect(14, 14, w - 28, h - 28);
    c.textAlign = "center";
    c.fillStyle = "#f3dfcd";
    c.font = "30px monospace";
    c.fillText("L O N D O N", w / 2, 74);
    c.font = "bold 124px Arial";
    c.fillText("PUBMAXXING", w / 2, 196, 853);
  });
  s.hit("Pubmaxxing", "pubmaxxing", 0, 3.072, -3.88, 3.8, 1.08);
  s.block(0, -4.44, 8.55, 1.08);
  s.point(0, 2.52, -3.25, 0xff9732, 4.6, 5);
  s.shadow(0, -2, 11, 3);
  s.box(0, 0.54, -2.1, 7.98, 1.08, 0.86, trim, s.wood);
  for (let i = -4; i <= 4; i++) {
    s.box(i * 0.87, 0.53, -1.65, 0.775, 0.87, 0.07, oak, s.wood);
    s.box(i * 0.87, 0.53, -1.61, 0.655, 0.73, 0.04, 0x45261c, s.wood);
    s.box(i * 0.87, 0.53, -1.58, 0.61, 0.67, 0.035, 0x794022, s.wood);
  }
  s.box(0, 1.11, -2.1, 8.18, 0.15, 1.14, 0x985334, s.wood);
  s.box(0, 1.04, -1.52, 8.17, 0.026, 0.036, cream, s.light);
  s.cylinder(0, 0.21, -1.36, 0.03, 7.86, brass, s.gloss, 0, half);
  s.block(0, -2, 8.12, 1.15);
  for (const x of [-3.44, -1.86, 1.86, 3.44]) stool(x, -0.89);
  // Fit the listings into the three centre panels without covering the pump.
  display(s, 0.605, -1.549, 2.98, 0.744);
  s.hit("Pint prices · Pubmaxxing", "pubmaxxing", 0, 0.605, -1.53, 2.98, 0.744);
  // A single oversized brass pump badge, using the three polygons in mark-mono.svg.
  s.cylinder(0, 1.29, -1.73, 0.28, 0.21, brass, s.gloss);
  s.cylinder(0, 1.58, -1.73, 0.105, 0.65, brass, s.gloss);
  s.cylinder(0, 1.74, -1.67, 0.54, 0.16, brass, s.gloss, half);
  s.cylinder(0, 1.74, -1.563, 0.507, 0.069, 0x0d3129, s.light, half);
  s.ring(0, 1.74, -1.518, 0.475, 0.009, 0xf1dfc3, s.light);
  s.wall(0, 1.74, -1.514, 0.693, 0.693, (c, w, h) => {
    c.fillStyle = "#0d3129";
    c.fillRect(0, 0, w, h);
    c.scale(w / 64, h / 64);
    c.fillStyle = "#f2dfcf";
    c.fill(
      new Path2D("M42 10H47L13 54H8ZM51 10H56L22 54H17ZM9 10H21L55 54H43Z"),
    );
  });
  s.hit("Pubmaxxing", "pubmaxxing", 0, 1.72, -1.49, 1.12, 1.13, 0.23);
  // A fan's racing helmet and number plate sit beside the pump.
  s.at(-1.08, 1.186, -1.83, 0.27, () => {
    s.cylinder(0, 0.033, 0, 0.367, 0.065, 0x112e27);
    s.ball(0, 0.366, 0, 0.593, 0.594, 0.64, 0xffd749, s.gloss);
    s.cylinder(0, 0.173, 0, 0.29, 0.216, 0xffcd35, s.gloss);
    s.ring(0, 0.125, 0, 0.286, 0.016, 0x4c216f, s.plain, half);
    s.ball(0, 0.394, 0.14, 0.612, 0.243, 0.437, 0x100c1a, s.gloss);
    s.ring(0, 0.475, 0, 0.273, 0.018, 0x632761, s.plain, half);
    s.sign(
      0,
      0.207,
      0.302,
      0.26,
      0.138,
      "44",
      "#492265",
      "#ffdd49",
      "italic Arial",
    );
  });
  for (const x of [0.86, 1.1]) pint(x, -1.72, 1.186);
  for (const x of [-2.94, -1.6, 1.6, 2.94]) {
    lamp(s, x, 2.956, -1.68, 0xffa42c);
    pint(x, -1.94, 1.185);
  }
  for (const dir of [-1, 1]) {
    s.point(dir * 2.65, 2.48, -2.28, 0xff9437, 5, 4.5);
    s.at(5.89 * dir, 0, 0.33, -dir * half, () => {
      s.box(0, 0.35, 0.57, 5.86, 0.61, 0.94, leather);
      s.box(0, 0.95, 0.21, 5.86, 0.81, 0.25, leather, s.gloss);
      for (let j = -12; j <= 12; j++)
        s.box(j * 0.235, 0.96, 0.339, 0.21, 0.79, 0.06, 0x6a1722);
      s.block(0, 0.54, 5.88, 1.05);
      for (const x of [-1.77, 1.77]) {
        s.shadow(x, 1.54, 2.55, 2);
        s.cylinder(x, 0.46, 1.6, 0.125, 0.87, trim);
        s.cylinder(x, 0.87, 1.6, 0.79, 0.124, oak, s.wood);
        s.cylinder(x, 0.807, 1.6, 0.79, 0.02, brass);
        s.block(x, 1.6, 1.36, 1.36);
        pint(x + 0.12, 1.49, 0.933);
        pint(x - 0.25, 1.93, 0.933);
        s.cylinder(x, 0.98, 1.7, 0.08, 0.105, 0xffd974, s.light);
        s.halo(x, 1.1, 1.7, 0xffa24d, 0.64);
        lamp(s, x, 2.79, 1.6, 0xffaa50);
      }
      s.point(0, 2.6, 1.5, 0xff9d50, 6, 5);
      s.box(0, 2.58, 0.13, 2.04, 1.98, 0.145, brass);
      s.wall(0, 2.58, 0.21, 1.91, 1.83, (c, w, h) => {
        c.fillStyle = dir === 1 ? "#702e42" : "#0d3129";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#f3dcc8";
        c.textAlign = "center";
        c.font = "italic bold 520px Arial";
        c.fillText(dir === 1 ? "44" : "LDN", 480, 602, 815);
        c.font = "49px monospace";
        c.fillText(dir === 1 ? "LEWIS HAMILTON" : "PUBMAXXING", 480, 755);
      });
    });
  }
  pot(s, -4.95, -3.46, 1.32);
  s.box(0, 0.009, 1.46, 3.68, 0.012, 4.03, 0x581824);
  for (let i = 0; i < 3; i++)
    for (const x of [-1, 1])
      s.box(x * (1.75 - i * 0.073), 0.018, 1.46, 0.024, 0.005, 3.9, 0xc68544);
  for (let i = -2; i <= 2; i++)
    s.box(
      0,
      0.018,
      1.47 + i * 0.674,
      0.42,
      0.005,
      0.42,
      0xa9613a,
      s.plain,
      0,
      0.785,
    );
  for (const x of [-4, 4]) s.block(x, -1.46, 0.35, 0.42);
}
