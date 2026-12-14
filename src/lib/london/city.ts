import { quays, streets } from "./quays";
import { City, type Vec } from "./geometry";
import { bridge } from "./bridge";

export const spacing = 46;
export const landmarks = [
  "Tower Bridge",
  "Pubmaxxing",
  "The Shard",
  "London Eye",
  "Big Ben",
];
const amber = 0xffbc69,
  ivory = 0xffebbd,
  steel = 0x7ca4c6;

function skyline(g: City) {
  for (let layer = 0; layer < 3; layer++) {
    let x = -110;
    while (x < spacing * 4 + 120) {
      const w = 1.1 + g.rand() * 4,
        h = 1 + g.rand() ** 2 * (5 + layer * 3);
      const depth = -12 - layer * 16 - g.rand() * 5;
      g.move(x, 0, depth, (g.rand() - 0.5) * 0.72);
      const col = [0x10192b, 0x1a243c, 0x263552][layer];
      g.block(0, 0, 0, w, h, 2, col);
      g.block(0, h, 0, w * 0.56, 0.36, 1.6, col);
      if (g.rand() > 0.68) {
        g.block(0, h, 0, 0.05, 0.91, 0.04, col);
        g.lamp(0, h + 0.91, 0, 0xff4633, 0.38);
      }
      const warm = g.rand() > 0.55;
      for (let y = 0.55; y < h - 0.2; y += 0.5)
        for (let j = -w / 2 + 0.26; j < w / 2 - 0.16; j += 0.41) {
          if (g.rand() < 0.5) continue;
          const c = warm ? 0xffbb72 : 0xa0d6ff;
          if (g.rand() < 0.14) g.lamp(j, y, 1.05, c, 0.38);
          g.panel(j, y, 1.02, 0.23, 0.15, g.rand() > 0.65 ? c : 0x435477);
        }
      x += w + 0.19;
    }
  }
  g.move(92, 0, -9);
  g.block(0, 0, 0, 340, 0.74, 1.1, 0x0e1424);
  for (let i = -160; i < 160; i++) {
    g.lamp(i, 0.83, 0.57, i % 5 ? amber : ivory, 0.57);
    if (i % 3 === 0) g.lamp(i, 0.87, 0.57, amber, 1.3);
  }
}

// Each letter is drawn on the fascia in the same local coordinates as the windows.
const letters: Record<string, string[]> = {
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  N: ["10001", "11001", "11001", "10101", "10011", "10011", "10001"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
};
function pub(g: City) {
  g.move(spacing, 0, 0, 0.35);
  const trim = 0x255047,
    brick = 0x784236;
  g.block(0, 0, 0, 14, 0.55, 7, 0x353240);
  g.block(0, 0.55, 0, 9, 7.5, 5, brick);
  g.block(0, 8, 0, 9.65, 1.9, 5.58, 0x233352, 0.64);
  for (const i of [-1, 1]) {
    g.block(i * 3, 8, -0.68, 0.73, 2.6, 1.2, brick);
    g.block(i * 3, 10.54, -0.68, 0.86, 0.24, 1.36, 0xb78863);
    for (const x of [-0.2, 0.2])
      g.block(i * 3 + x, 10.78, -0.68, 0.23, 0.38, 0.4, 0x924933);
  }
  for (let i = 0; i < 27; i++) {
    const y = 3.38 + i * 0.17;
    g.line([-4.5, y, 2.51], [4.5, y, 2.51], 0x4b3335);
    for (let j = 0; j < 18; j++) {
      const x = -4.5 + j * 0.5 + (i % 2) * 0.25;
      g.line([x, y, 2.51], [x, y + 0.16, 2.51], 0x543638);
    }
  }
  for (const y of [3.68, 5.91, 7.91])
    g.block(0, y, 0, 9.36, 0.16, 5.38, 0xbf9c78);
  for (let i = -2; i <= 2; i++)
    for (const y of [4.06, 6.25]) {
      const x = i * 1.72;
      g.block(x, y, 2.58, 1.24, 1.49, 0.22, 0xd4ac7b);
      g.panel(x, y + 0.1, 2.7, 1.04, 1.27, 0x151c2a);
      for (const dx of [-0.242, 0.242])
        for (let j = 0; j < 3; j++)
          g.panel(
            x + dx,
            y + 0.13 + j * 0.407,
            2.72,
            0.418,
            0.355,
            g.rand() > 0.22 ? 0xf19a47 : 0x553d36,
          );
      g.block(x, y - 0.03, 2.74, 1.36, 0.12, 0.31, ivory);
      g.block(x, y + 1.44, 2.74, 1.33, 0.11, 0.27, 0xc8ac87);
      g.lamp(x, y + 0.61, 2.76, amber, 1.98);
    }
  g.block(0, 0.52, 0, 9.32, 3.1, 5.56, trim);
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.77;
    g.panel(x, 0.65, 2.8, 1.64, 2.03, 0x0c1d27);
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 5; j++)
        g.panel(
          x - 0.54 + k * 0.36,
          0.88 + j * 0.341,
          2.83,
          0.31,
          0.297,
          j === 4 ? 0xffe293 : g.rand() > 0.33 ? 0xe58537 : 0xbb5524,
        );
    g.lamp(x, 2.2, 2.92, amber, 1.9);
    g.block(x, 0.56, 2.88, 1.66, i === 0 ? 0.17 : 0.69, 0.25, trim);
    g.block(x - 0.87, 0.55, 2.92, 0.17, 2.16, 0.26, 0x437467);
  }
  g.block(0, 2.72, 2.91, 9.64, 0.94, 0.28, 0x702d43);
  for (const y of [2.72, 3.62]) g.panel(0, y, 3.08, 9.64, 0.05, amber);
  [..."PUBMAXXING"].forEach((c, i) =>
    letters[c].forEach((row, j) =>
      [...row].forEach((bit, k) => {
        if (bit === "1")
          g.panel(
            (i - 4.5) * 0.606 + (k - 2) * 0.097,
            3.42 - j * 0.092,
            3.1,
            0.099,
            0.097,
            ivory,
          );
      }),
    ),
  );
  for (const x of [-4.45, -3.46, 3.46, 4.45]) {
    g.block(x, 2.94, 3.23, 0.22, 0.47, 0.2, ivory);
    g.lamp(x, 3.14, 3.38, amber, 1.73);
  }
  for (let i = 0; i < 6; i++)
    g.panel(
      0,
      8.22 + i * 0.26,
      2.72 - i * 0.13,
      9.21 - i * 0.44,
      0.02,
      0x4b5972,
    );
  for (const x of [-2.65, 0, 2.65]) {
    g.block(x, 8.11, 2.57, 1.16, 0.91, 0.46, 0x494140);
    g.block(x, 9, 2.57, 1.36, 0.61, 0.67, 0x182638, 0.01);
    g.panel(x, 8.21, 2.81, 0.82, 0.65, 0xfac382);
    g.panel(x, 8.21, 2.82, 0.07, 0.66, 0x584439);
    g.panel(x, 8.51, 2.82, 0.89, 0.063, 0x584439);
    g.lamp(x, 8.52, 2.87, amber, 0.95);
  }
  for (const side of [-1, 1]) {
    for (const x of [1.77, 3.54]) {
      g.block(x * side, 1.1, 3, 1.56, 0.16, 0.36, 0x573d33);
      for (let i = -6; i <= 6; i++) {
        g.block(
          side * x + i * 0.11,
          1.25,
          3,
          0.18,
          0.12 + g.rand() * 0.14,
          0.19,
          0x42864e,
        );
        if (g.rand() > 0.31)
          g.panel(
            side * x + i * 0.11,
            1.31 + g.rand() * 0.12,
            3.11,
            0.07,
            0.07,
            0xff695c,
          );
      }
    }
    g.block(5.7 * side, 0.54, 3, 0.083, 3.1, 0.08, 0x413f41);
    g.block(5.7 * side, 3.55, 3, 0.34, 0.46, 0.33, ivory);
    g.block(5.7 * side, 4.01, 3, 0.5, 0.32, 0.5, 0x27364a, 0.07);
    g.lamp(5.7 * side, 3.81, 3.23, amber, 2.8);
  }
  for (let i = -10; i <= 10; i++) g.lamp(i * 0.66, 0.59, 3.56, amber, 0.34);
}

function shard(g: City) {
  g.move(spacing * 2, 0, 0, -0.32);
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.65,
      h = 3.8 + g.rand() * 2.3;
    g.block(x, 0, -2, 1.66, h, 2, 0x142339);
    for (let j = 0.3; j < h; j += 0.23)
      g.panel(x, j, -0.98, 1.5, 0.05, g.rand() > 0.68 ? amber : steel);
  }
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.9,
      h = 11.9 - Math.abs(j) * 1.12,
      z = j === 0 ? 1.2 : 0.8;
    g.block(x, 0, 0, 1.94, h, z * 2, j === 0 ? 0x37617e : 0x264363, 0.04);
    for (let i = 0; i < 58; i++) {
      const y = (h * (i + 0.5)) / 58,
        k = 1 - (y / h) * 0.96;
      g.panel(
        x,
        y,
        z * k + 0.03,
        1.88 * k,
        0.063,
        g.rand() > 0.8 ? 0xfee1a1 : g.rand() > 0.25 ? 0x84cae7 : 0x0b192c,
      );
    }
    for (let i = -4; i <= 4; i++)
      g.beam(
        [x + i * 0.24, 0, z + 0.05],
        [x + i * 0.009, h, z * 0.04 + 0.04],
        0.025,
        0xb0d8e8,
      );
    g.lamp(x, h, 0, 0xff573e, 0.61);
  }
}

export function wheel(g: City) {
  g.move(spacing * 3, 0, 0, -0.32);
  const at = (i: number, r: number, z: number): Vec => [
    Math.sin((i * Math.PI) / 64) * r,
    5.77 + Math.cos((i * Math.PI) / 64) * r,
    z,
  ];
  for (const z of [-0.27, 0.27]) {
    g.ring(0, 5.77, z, 4.88, 0.07, 0x599fc8);
    g.ring(0, 5.77, z, 5.11, 0.049, 0xc2e6ff);
    for (let i = 0; i < 128; i++) {
      g.beam(at(i, 4.88, z), at(i + 0.5, 5.11, z), 0.029, steel);
      g.line(at(i + 0.5, 5.11, z), at(i + 1, 4.88, z), 0xadcff0);
      g.lamp(...at(i, 5.09, z), 0x71dfff, 0.46);
      if (i % 4 === 0) {
        g.line([0, 5.77, z * 2], at(i, 4.9, z), 0x76a1cc);
        g.line([0, 5.77, z * 2], at(i + 1, 4.9, z), 0x487ca7);
        g.block(...at(i, 5.19, 0), 0.47, 0.23, 0.63, 0x95d3ff);
        g.lamp(...at(i, 5.31, 0), ivory, 0.59);
      }
    }
  }
}
function clock(g: City) {
  g.move(spacing * 4, 0, 0, 0.36);
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.36;
    g.block(x, 0, -2, 1.38, 3.42, 2, 0x87654d);
    g.block(x, 3.4, -2, 1.38, 0.96, 2, 0x48414a, 0.49);
    g.block(x + 0.65, 0, -0.96, 0.22, 4.51, 0.26, 0xad8a66);
    for (let j = -1; j <= 1; j++)
      for (const y of [0.48, 1.5, 2.52])
        g.panel(x + 0.33 * j, y, -0.98, 0.21, 0.66, 0xffc060);
  }
  g.block(0, 0, 0, 2.13, 8.51, 2.13, 0xab8258);
  for (let i = -4; i <= 4; i++) {
    g.panel(i * 0.21, 0, 1.085, 0.096, 6.3, 0x493b36);
    g.panel(i * 0.21 + 0.074, 0, 1.09, 0.031, 6.3, 0xffcb80);
  }
  for (const y of [0.7, 1.9, 3.1, 4.3, 5.5, 6.25, 8.36, 8.62]) {
    g.block(0, y, 0, 2.31, 0.12, 2.3, 0x715039);
    g.block(0, y + 0.12, 0, 2.28, 0.052, 2.29, goldTone);
  }
  g.block(0, 8.72, 0, 2.33, 1.11, 2.33, 0x27444f, 0.54);
  g.block(0, 9.8, 0, 1.2, 0.75, 1.2, 0xb69d6e);
  g.block(0, 10.56, 0, 1.49, 1.45, 1.49, 0x27444f, 0.06);
  for (const x of [-1, 1]) {
    g.block(x, 8.7, 1, 0.19, 1.02, 0.19, amber, 0.05);
    g.lamp(x, 8.7, 1, amber, 1.32);
  }
  for (let i = 0; i < 4; i++) {
    g.move(spacing * 4, 0, 0, 0.36 + (i * Math.PI) / 2);
    g.ring(0, 7.37, 1.08, 0.87, 0.2, 0x282534);
    for (let j = 0; j < 72; j++) {
      const point = (a: number): Vec => [
        Math.sin((a * Math.PI) / 36) * 0.85,
        7.37 + Math.cos((a * Math.PI) / 36) * 0.85,
        1.09,
      ];
      g.face([0, 7.37, 1.09], point(j), point(j + 1), [0, 7.37, 1.09], ivory);
    }
    g.ring(0, 7.37, 1.1, 0.61, 0.025, 0x69543b);
    for (let j = 0; j < 60; j++) {
      const a = (j * Math.PI) / 30;
      g.beam(
        [Math.sin(a) * 0.79, 7.37 + Math.cos(a) * 0.79, 1.12],
        [Math.sin(a) * 0.84, 7.37 + Math.cos(a) * 0.84, 1.12],
        0.022,
        0x241d1b,
      );
    }
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      g.beam(
        [Math.sin(a) * 0.65, 7.37 + Math.cos(a) * 0.65, 1.12],
        [Math.sin(a) * 0.81, 7.37 + Math.cos(a) * 0.81, 1.12],
        0.045,
        0x443438,
      );
    }
    for (let j = -2; j <= 2; j++)
      g.panel(j * 0.2, 9.97, 0.62, 0.095, 0.46, 0x332e2f);
    for (const x of [-0.58, 0.58]) g.panel(x, 9.8, 0.64, 0.081, 0.78, amber);
    for (let j = 0; j < 4; j++)
      g.panel(
        0,
        8.96 + j * 0.22,
        1.084 - j * 0.11,
        2.14 - j * 0.23,
        0.05,
        0x758587,
      );
  }
}
const goldTone = 0xffcd8a;

export function buildCity() {
  const g = new City();
  skyline(g);
  bridge(g);
  pub(g);
  shard(g);
  clock(g);
  quays(g, spacing);
  streets(g);
  g.move(spacing * 3, 0, 0, -0.32);
  for (const x of [-1.53, 1.53])
    g.beam([x, 0, 1.6], [0, 5.77, 0.7], 0.19, steel);
  g.block(0, 5.58, 0, 0.6, 0.4, 1.65, ivory);
  return g;
}

// Recent original repositories get a building either side of the Eye.
// A stable roof profile identifies each project as the list changes.
export function projectQuay(names: string[]) {
  const g = new City();
  names.slice(0, 6).forEach((name, i) => {
    let hash = 17;
    for (const ch of name)
      hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0;
    const floors = 5 + (hash % 9);
    const accent = [0xffbb72, 0xaffad4, 0xa0d6ff, 0xc6aaff][(hash >>> 6) % 4];
    const height = floors * 0.48;
    g.move(
      spacing * 3 + (i % 2 ? -1 : 1) * (8 + Math.floor(i / 2) * 2.75),
      0.75,
      -6.6,
      i % 2 ? 0.18 : -0.18,
    );
    g.block(0, 0, 0, 2.34, height, 2, 0x223257);
    g.block(0, height, 0, 2.38, 0.07, 2.05, accent);
    g.block(0, height + 0.07, 0, 1.55, 0.37, 1.3, 0x27344f, 0.75);
    for (let row = 0; row < floors; row++)
      for (let k = 0; k < 5; k++)
        g.panel(
          k * 0.42 - 0.84,
          0.13 + row * 0.48,
          1.01,
          0.25,
          0.22,
          (hash >> ((row * 5 + k) % 31)) & 1 ? accent : 0x40516f,
        );
  });
  return g.triangles;
}
