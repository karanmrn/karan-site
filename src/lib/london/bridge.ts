import { City, type Vec } from "./geometry";
const stone = 0x948478,
  iron = 0x275486,
  gold = 0xffce87,
  roof = 0x23354c;

function tower(g: City, x: number) {
  const base = 2.24;
  g.block(x, 0, 0, 3.42, 1.02, 3.3, 0x414359, 0.9);
  g.block(x, 0.96, 0, 3.26, 0.14, 3.22, 0xa79686);
  g.block(x, 1.1, 0, 2.55, 1.1, 2.4, 0x877767);
  g.block(x, base, 0, 2.14, 5.91, 1.78, stone);
  g.block(x, 8.1, 0, 2.12, 0.85, 1.78, 0x786557, 0.71);
  g.block(x, 8.92, 0, 1.53, 1.55, 1.3, roof, 0.06);
  g.block(x, 10.42, 0, 0.037, 0.67, 0.04, gold);
  for (const i of [-1, 1]) {
    g.beam(
      [x + i * 0.758, 8.96, 0.66],
      [x + i * 0.035, 10.43, 0.051],
      0.037,
      0x839ab8,
    );
    for (let j = 0; j < 6; j++)
      g.panel(x + i * (0.12 + j * 0.104), 8.35, 0.896, 0.026, 0.5, 0xffd890);
  }
  for (let i = 0; i < 8; i++)
    g.panel(x, 0.15 + i * 0.099, 1.68 - i * 0.016, 2.95, 0.025, 0x565368);
  for (const dx of [-1.18, -0.97, 0.97, 1.18])
    g.panel(x + dx, 1.1, 1.238, 0.064, 0.92, 0xc6a37b);
  for (const side of [-1, 1]) {
    const a = x + side * 0.97;
    for (const z of [-0.84, 0.84]) {
      g.block(a, base, z, 0.46, 5.94, 0.48, 0xb69a78);
      for (const y of [2.36, 3.42, 5.52, 7.24, 7.97, 8.22])
        g.block(a, y, z, 0.54, 0.09, 0.56, 0xe7c6a0);
      g.block(a, 8.21, z, 0.4, 0.55, 0.4, 0x947b69);
      g.block(a, 8.76, z, 0.49, 1.05, 0.49, roof, 0.04);
      g.block(a, 9.77, z, 0.031, 0.31, 0.031, gold);
      g.lamp(a, 8.22, z + 0.28, 0xffab50, 0.68);
      for (const dx of [-0.16, 0.16])
        g.panel(a + dx, 2.4, z + 0.247, 0.035, 5.56, 0xffda97);
      for (let i = 0; i < 23; i++)
        g.line(
          [a - 0.22, 2.5 + i * 0.24, z + 0.244],
          [a + 0.22, 2.5 + i * 0.24, z + 0.244],
          0x93796a,
        );
    }
  }
  for (let i = 0; i < 36; i++) {
    const y = 2.47 + i * 0.155;
    g.line([x - 0.78, y, 0.896], [x + 0.78, y, 0.896], 0x8a7567);
    for (let k = -1; k <= 1; k++) {
      const X = x + k * 0.43 + (i % 2) * 0.19;
      g.line([X, y, 0.896], [X, y + 0.154, 0.896], 0x9b846e);
    }
  }
  for (const y of [2.65, 3.53, 5.65, 6.86, 7.88, 8.13]) {
    g.block(x, y, 0, 2.4, 0.085, 2, 0x534f51);
    g.panel(x, y + 0.07, 1.01, 2.32, 0.037, gold);
  }
  for (const dx of [-0.54, -0.18, 0.18, 0.54]) {
    for (const y of [2.91, 3.96, 4.88, 6.06, 7.23]) {
      const h = y === 3.96 ? 0.65 : 0.42;
      g.panel(x + dx, y - 0.06, 0.907, 0.252, h + 0.13, 0xe2bb88);
      g.panel(x + dx, y, 0.92, 0.19, h, 0x282b3a);
      g.beam(
        [x + dx - 0.09, y + h, 0.92],
        [x + dx, y + h + 0.11, 0.92],
        0.066,
        0x282b3a,
      );
      g.beam(
        [x + dx + 0.09, y + h, 0.92],
        [x + dx, y + h + 0.11, 0.92],
        0.066,
        0x282b3a,
      );
      g.panel(x + dx, y, 0.925, 0.038, h, 0x988576);
      if (g.rand() > 0.65) g.lamp(x + dx, y + 0.16, 0.95, gold, 0.32);
    }
    g.block(x + dx, 8.16, 0.82, 0.21, 0.53, 0.25, stone);
    g.block(x + dx, 8.69, 0.82, 0.25, 0.46, 0.29, roof, 0.02);
  }
  for (let i = -3; i <= 3; i++) {
    g.panel(x + i * 0.21, 1.16, 1.216, 0.135, 0.74, 0x38343c);
    g.lamp(x + i * 0.21, 1.24, 1.23, gold, 0.42);
  }
  for (const x0 of [-0.94, 0.94]) {
    g.lamp(x + x0, 2.55, 1.21, 0xff9e29, 2.8);
    g.lamp(x + x0, 5.77, 1.21, 0xffa841, 2.2);
    g.lamp(x + x0, 7.93, 1.21, 0xffb156, 1.9);
  }
  for (const y of [2.78, 5.79, 7.9])
    for (const dx of [-0.68, 0.68]) g.lamp(x + dx, y, 1.12, 0xffb651, 1.3);
}
export function bridge(g: City) {
  g.move(0, 0, 0, -0.39);
  for (const s of [-1, 1]) {
    tower(g, s * 4.32);
    g.block(s * 16, 0, 0, 1.6, 4.1, 2, 0x625a54);
    g.block(s * 16, 4.1, 0, 1.7, 1.5, 2.1, roof, 0.15);
    for (const z of [-0.85, 0.86]) {
      for (const offset of [0, 0.29]) {
        const cable = (t: number): Vec => [
          s * (4.32 + t * 11.68),
          7.05 - 8.4 * t + 5.15 * t * t + offset,
          z,
        ];
        for (let i = 0; i < 56; i++) {
          const a = cable(i / 56),
            b = cable((i + 1) / 56);
          g.beam(a, b, 0.115, iron);
          g.beam(
            [a[0], a[1] + 0.05, z + 0.01],
            [b[0], b[1] + 0.05, z + 0.01],
            0.033,
            0xb3dffb,
          );
          if (i % 2 === 0 && offset === 0) {
            g.beam(a, [a[0], 2.36, z], 0.039, 0x92b8db);
            g.lamp(...a, 0xc4eaff, 0.24);
          }
        }
      }
    }
  }
  for (const z of [-0.72, 0.72]) {
    g.block(0, 6.95, z, 6.74, 0.18, 0.24, iron);
    g.block(0, 7.52, z, 6.74, 0.12, 0.25, iron);
    for (let i = 0; i < 28; i++) {
      const a = -3.36 + i * 0.24;
      g.beam([a, 7.13, z], [a + 0.24, 7.52, z], 0.042, 0x9bc1d9);
      g.beam([a, 7.52, z], [a + 0.24, 7.13, z], 0.032, 0x709ab4);
      g.lamp(a, 7.1, z + 0.14, gold, 0.22);
    }
  }
  for (const side of [-1, 1]) deck(g, side * 3.5, side * 20);
}
export function leaves(g: City) {
  g.move(0, 0, 0, -0.39);
  for (const side of [-1, 1]) {
    // Keep both halves independent at the centre joint.
    deck(g, side * 0.018, side * 3.5);
    for (let j = 0; j < 42; j++) {
      const p = (i: number): Vec => [
        side * (0.018 + i * 0.0829),
        1.92 - 0.46 * Math.pow(i / 42, 3),
        0.84,
      ];
      g.beam(p(j), p(j + 1), 0.081, 0x6098bb);
      if (j > 0)
        g.beam([side * (0.001 + j * 0.0833), 2, 0.84], p(j), 0.048, iron);
    }
  }
}
function deck(g: City, a: number, b: number) {
  const mid = (a + b) / 2,
    width = Math.abs(b - a);
  g.block(mid, 2.03, 0, width, 0.26, 1.58, 0x1b3353);
  const dir = Math.sign(b - a);
  for (let i = 0; i < Math.round(width * 4); i++) {
    const x = a + dir * i * 0.25,
      end = x + dir * 0.249;
    g.beam([x, 2.06, 0.82], [end, 2.26, 0.82], 0.039, 0x93b5cf);
    g.beam([x, 2.26, 0.82], [end, 2.06, 0.82], 0.035, 0x427bb6);
    g.panel(x + 0.016 * dir, 2.29, 0.81, 0.027, 0.18, 0xaebfd6);
    g.lamp(x, 2.31, 0.84, gold, 0.27);
    if (i % 5 === 2) {
      g.block(x, 2.34, 0.84, 0.027, 0.53, 0.027, 0x647487);
      g.lamp(x, 2.92, 0.84, 0xffbb6b, 0.76);
      g.lamp(x, 2.28, 0.88, 0xff9638, 0.62);
    }
  }
  for (const y of [2.01, 2.29, 2.47])
    g.panel(mid, y, 0.86, width, 0.031, y === 2.29 ? gold : 0x769eca);
}
