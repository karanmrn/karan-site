import { SetDesign, brass, oak } from "./kit";
import { pot, lamp } from "./shell";
const half = Math.PI / 2;
export function pub(s: SetDesign) {
  const trim = 0x351713,
    leather = 0x85192b,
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
  s.box(0, 2.705, -4.05, 3.68, 1.5, 0.24, brass, s.gloss);
  s.wall(0, 2.705, -3.917, 3.57, 1.4, (c, w, h) => {
    c.fillStyle = "#0d2824";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#b59158";
    c.lineWidth = 4;
    c.strokeRect(15, 15, w - 30, h - 30);
    c.textAlign = "center";
    c.fillStyle = "#e9bd7d";
    c.font = "28px monospace";
    c.fillText("•   L O N D O N   •", 480, 64);
    c.shadowBlur = 18;
    c.shadowColor = "#ff851a";
    c.fillStyle = "#fff2bc";
    c.font = "italic 900 147px Arial";
    c.fillText("PUBMAXX", 480, 212, 850);
    c.font = "italic 98px Georgia";
    c.fillText("Arms", 480, 320);
  });
  s.hit("How I built PubMaxx", "/pub?tap=3", 0, 2.68, -3.88, 3.5, 1.42);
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
  for (const x of [-3.44, -1.86, 0, 1.86, 3.44]) stool(x, -0.89);
  const names = ["Budget", "Play", "X-ray", "Bill"];
  names.forEach((name, i) => {
    const x = (i - 1.5) * 0.88;
    s.cylinder(x, 1.456, -1.86, 0.075, 0.57, brass, s.gloss);
    s.cylinder(x, 1.732, -1.85, 0.238, 0.11, brass, s.gloss, half);
    s.cylinder(
      x,
      1.732,
      -1.776,
      0.209,
      0.06,
      i % 2 ? 0x213e35 : leather,
      s.gloss,
      half,
    );
    s.cylinder(x, 1.56, -1.68, 0.022, 0.29, brass, s.gloss, half);
    s.sign(
      x,
      1.733,
      -1.731,
      0.397,
      0.196,
      name,
      i % 2 ? "#12372e" : "#632023",
      "#ffefce",
      "italic Georgia",
    );
    s.hit(name, "/pub?tap=" + (i + 1), x, 1.58, -1.76, 0.74, 0.94, 0.47);
  });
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
      if (dir === 1) {
        s.wall(0, 2.58, 0.21, 1.91, 1.83, (c, w, h) => {
          c.fillStyle = "#182923";
          c.fillRect(0, 0, w, h);
          for (let j = 0; j < 20; j++)
            for (const [r, a, b] of [
              [392, "#101214", "#f2d4a3"],
              [338, "#b63c32", "#188559"],
              [313, "#101214", "#f2d4a3"],
              [212, "#b63c32", "#188559"],
              [184, "#101214", "#f2d4a3"],
            ] as const) {
              c.beginPath();
              c.moveTo(w / 2, h / 2);
              c.arc(
                w / 2,
                h / 2,
                r,
                (j * Math.PI) / 10,
                ((j + 1) * Math.PI) / 10,
              );
              c.fillStyle = j % 2 ? a : b;
              c.fill();
            }
          c.fillStyle = "#e64524";
          c.beginPath();
          c.arc(w / 2, h / 2, 34, 0, 7);
          c.fill();
        });
        s.hit("The £12 challenge", "/pub?tap=2", 0, 2.58, 0.26, 2, 2);
      } else {
        s.wall(0, 2.58, 0.21, 1.91, 1.83, (c, w, h) => {
          c.fillStyle = "#11221c";
          c.fillRect(0, 0, w, h);
          c.fillStyle = "#f6d897";
          c.textAlign = "center";
          c.font = "italic 138px Georgia";
          c.fillText("Tonight", 480, 190);
          c.font = "bold 245px Arial";
          c.fillText("£12", 480, 470);
          c.font = "65px monospace";
          c.fillText("FOUR FRIENDS", 480, 635);
          c.fillText("30 SECONDS", 480, 745);
        });
        s.hit("Take the challenge", "/pub?tap=2", 0, 2.58, 0.26, 2, 2);
      }
    });
  }
  // Illuminated jukebox in the corner.
  s.at(4.79, 0, -3.4, -0.51, () => {
    s.box(0, 0.85, 0, 1.16, 1.65, 0.59, leather);
    s.cylinder(0, 1.65, 0, 0.58, 0.59, leather, s.gloss, half);
    for (const k of [-1, 1])
      s.box(k * 0.47, 0.92, 0.32, 0.058, 1.63, 0.056, 0xffb048, s.light);
    s.ring(0, 1.65, 0.336, 0.465, 0.036, 0xffb048, s.light);
    for (let i = -4; i <= 4; i++)
      s.box(i * 0.084, 0.65, 0.31, 0.035, 0.91, 0.05, brass, s.gloss);
    s.sign(
      0,
      1.53,
      0.38,
      0.91,
      0.32,
      "Jukebox",
      "#5b122b",
      "#fff0ae",
      "italic Georgia",
    );
    s.hit("Play LondonMaxxing", "spotify", 0, 1, 0.22, 1.35, 2.35, 0.6);
    s.block(0, 0, 1.2, 0.64);
    s.halo(0, 1.68, 0.42, 0xff2d31, 1.9);
  });
  pot(s, -4.95, -3.46, 1.32);
  s.at(3.6, 0, 4.8, Math.PI, () => {
    s.sign(
      0,
      2.45,
      0,
      2.38,
      0.85,
      "Last orders",
      "#331526",
      "#ffc980",
      "italic Georgia",
    );
    s.hit("Last orders · After Hours", "/after-hours", 0, 2.45, 0, 2.4, 1);
  });
  s.hit("Get a round", "/pub?tap=0", 0, 0.6, -1.58, 7.96, 1.1);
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
