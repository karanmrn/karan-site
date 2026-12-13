import { City } from "./geometry";

// Four piers between the landmarks. The near ironwork crosses the lens
// faster than the warehouses and the skyline on the opposite bank.
export function quays(g: City, spacing: number) {
  const black = 0x101625,
    gold = 0xf7b76a;
  for (let i = 0; i < 4; i++) {
    const mid = (i + 0.5) * spacing;
    g.move(mid, 0, -3, -0.075);
    for (let j = -2; j <= 2; j++) {
      const x = j * 4.2,
        h = 2.8 + g.rand() * 2.3;
      g.block(
        x,
        0,
        0,
        4.2,
        h,
        3,
        [0x412835, 0x422b2a, 0x664437, 0x283348, 0x55322e][j + 2],
      );
      g.block(x, h, 0, 4.35, 0.18, 3.3, 0x916a54);
      g.block(x, h + 0.18, 0, 4.15, 1.08, 3, 0x18202f, 0.61);
      g.block(x + 1.08, h + 0.27, 0, 0.36, 1.21, 0.62, 0x452c29);
      for (let k = -2; k <= 2; k++)
        for (let y = 0.62; y < h - 0.62; y += 1.02) {
          const w = x + k * 0.77;
          g.panel(w, y - 0.08, 1.54, 0.54, 0.78, black);
          g.panel(w, y, 1.55, 0.41, 0.58, g.rand() > 0.44 ? gold : 0x243349);
          g.panel(w, y + 0.36, 1.56, 0.41, 0.04, black);
          g.panel(w, y, 1.57, 0.035, 0.58, black);
        }
    }
    g.move(mid, 0, 11.8, 0.13);
    g.block(0, 0.22, 0, 14, 0.27, 1.22, black);
    g.panel(0, 0.435, 0.635, 14, 0.035, 0x97623f);
    for (let k = -6; k <= 6; k++) {
      g.block(k, 0, 0.28, 0.12, 0.97, 0.12, black);
      g.block(k, 0.94, 0.28, 0.135, 0.045, 0.14, 0x986b44);
    }
    g.block(0, 0.93, 0.28, 12, 0.047, 0.045, black);
    for (let k = -1; k <= 1; k++) {
      const x = k * 6;
      g.block(x, 0.4, 0.22, 0.32, 0.5, 0.32, black, 0.65);
      g.block(x, 0.83, 0.22, 0.13, 3.1, 0.13, black, 0.62);
      g.block(x, 3.85, 0.22, 0.24, 0.11, 0.24, 0x957346);
      g.block(x, 3.96, 0.22, 0.36, 0.59, 0.36, 0xffd699, 1.36);
      for (const sign of [-1, 1])
        g.beam(
          [x + sign * 0.19, 3.94, 0.49],
          [x + sign * 0.25, 4.56, 0.49],
          0.041,
          black,
        );
      g.block(x, 4.54, 0.22, 0.67, 0.27, 0.68, black, 0.15);
      g.lamp(x, 4.18, 0.57, 0xff9d42, 3.26);
      g.lamp(x, 4.23, 0.57, 0xffe3c0, 1.12);
      if (k === 1) continue;
      for (let n = 0; n < 24; n++) {
        const y = (v: number) => 3.84 - 0.88 * Math.sin((Math.PI * v) / 24);
        g.line(
          [x + n / 4, y(n), 0.27],
          [x + (n + 1) / 4, y(n + 1), 0.27],
          black,
        );
        if (n % 2 === 1) {
          g.lamp(x + n / 4, y(n) - 0.072, 0.27, gold, 0.52);
          g.panel(x + n / 4, y(n) - 0.094, 0.28, 0.048, 0.067, 0xffdc9d);
        }
      }
    }
  }
}
