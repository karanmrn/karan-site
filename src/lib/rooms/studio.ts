import { paintPrint, prints } from "./prints";
import { SetDesign, dark } from "./kit";
import { display } from "./interior";
import { pot } from "./shell";
const half = Math.PI / 2;
export function studio(s: SetDesign) {
  const silver = 0x8a9db1,
    teal = 0x61ffc9;
  s.point(-1, 2, -2.5, 0x4fdfff, 5, 5);
  s.point(2, 1.5, -2.3, 0x954aff, 5, 5);
  s.point(-3, 2, 2.64, 0xffac68, 5, 4.6);
  s.shadow(0, -1.64, 9.2, 3.9);
  s.box(0, 0.94, -1.61, 5.91, 0.129, 2.14, 0xa06b40, s.wood);
  s.box(0, 0.865, -0.585, 5.65, 0.023, 0.032, teal, s.light);
  s.box(0, 1.011, -1.69, 3.13, 0.016, 1.04, 0x152232);
  s.block(0, -1.61, 5.91, 2.14);
  for (const x of [-2.54, 2.54]) {
    for (const z of [-2.42, -0.79])
      s.box(x, 0.444, z, 0.13, 0.888, 0.14, 0x192636, s.gloss);
    s.box(x, 0.058, -1.61, 0.16, 0.095, 1.83, 0x192636, s.gloss);
  }
  // Open aluminium laptop. The display, keyboard and trackpad share a hinge.
  const z = -2.45;
  s.box(0, 1.078, -1.59, 2.88, 0.106, 1.82, silver, s.gloss);
  s.box(0, 1.12, -1.59, 2.855, 0.03, 1.8, 0x677285, s.gloss);
  s.box(0, 1.924, z, 2.88, 1.801, 0.069, silver, s.gloss);
  s.box(0, 1.924, z + 0.043, 2.863, 1.79, 0.046, 0x050609);
  s.wall(0, 1.928, z + 0.069, 2.773, 1.672, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#142746");
    bg.addColorStop(0.52, "#62528b");
    bg.addColorStop(1, "#e99896");
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffdda5";
    c.beginPath();
    c.arc(790, 159, 89, 0, Math.PI * 2);
    c.fill();
    ["#cd8291", "#864e84", "#523d71", "#352e58", "#172341", "#101831"].forEach(
      (color, i) => {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(0, 240 + i * 34);
        c.bezierCurveTo(312, 110 + i * 63, 548, 493 + i * 16, w, 195 + i * 41);
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.fill();
      },
    );
    c.fillStyle = "#fdf0de";
    c.font = "italic 137px Georgia";
    c.fillText("Karan OS", 48, 188, 625);
    c.font = "31px monospace";
    c.fillText("LOCAL MODELS", 53, 360);
    c.font = "bold 51px Arial";
    c.fillText("Qwen 4", 53, 441);
    c.font = "39px Arial";
    c.fillText("Qwen 3.8    /    Gemma 4", 53, 511);
    c.font = "58px Arial";
    c.fillText("↗", 841, 482);
    c.fillStyle = "#050609";
    c.beginPath();
    c.roundRect(417, -19, 126, 40, 9);
    c.fill();
  });
  display(s, 2.0, z + 0.074, 2.76, 0.22);
  s.ball(0, 2.784, z + 0.074, 0.025, 0.025, 0.016, 0x4a6983, s.gloss);
  s.box(0, 1.14, -1.89, 2.395, 0.026, 0.88, 0x0f1421);
  for (let row = 0; row < 6; row++) {
    for (let j = 0; j < 15; j++) {
      if (row === 5 && j > 3 && j < 11) continue;
      s.box(
        (j - 7) * 0.158,
        1.164,
        -2.25 + row * 0.145,
        0.146,
        0.03,
        0.127,
        0x202331,
      );
    }
  }
  s.box(0, 1.165, -1.525, 1.083, 0.03, 0.127, 0x202331);
  for (const side of [-1, 1])
    for (let i = 0; i < 24; i++)
      s.box(
        side * 1.304,
        1.14,
        -2.28 + i * 0.034,
        0.129,
        0.006,
        0.012,
        0x34394a,
      );
  s.box(0, 1.139, -1.078, 1.08, 0.009, 0.606, 0x414954);
  s.box(0, 1.145, -1.078, 1.064, 0.009, 0.59, 0x717d90, s.gloss);
  s.hit("Local models", "models", 0, 1.936, z + 0.07, 2.92, 1.824, 0.13);
  s.hit("Local models", "models", 0, 1.163, -1.548, 2.86, 0.115, 1.75);
  // Four compact DGX Spark units, with the perforated gold fronts facing the room.
  for (let i = 0; i < 4; i++) {
    const x = 2.066,
      y = 1.153 + i * 0.316;
    s.box(x, y, -1.86, 0.889, 0.267, 0.921, 0xbb9757, s.gloss);
    s.box(x, y, -1.386, 0.848, 0.225, 0.028, 0x392c23);
    s.wall(x, y, -1.368, 0.821, 0.199, (c, w, h) => {
      c.fillStyle = "#3d2e21";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#d2b474";
      c.lineWidth = 6;
      for (let k = -h; k < w + h; k += 24) {
        c.beginPath();
        c.moveTo(k, 0);
        c.lineTo(k + h, h);
        c.moveTo(k, 0);
        c.lineTo(k - h, h);
        c.stroke();
      }
      c.fillStyle = "#1e1714";
      c.fillRect(54, 60, 314, 95);
      c.fillStyle = "#f8e0a2";
      c.font = "bold 48px Arial";
      c.fillText("DGX Spark", 74, 123);
    });
    s.ball(x + 0.351, y, -1.351, 0.03, 0.03, 0.016, teal, s.light);
    s.box(x, y - 0.146, -1.866, 0.756, 0.035, 0.803, 0x10131e);
  }
  s.hit(
    "4 × NVIDIA DGX Spark",
    "models",
    2.066,
    1.626,
    -1.84,
    0.91,
    1.266,
    0.955,
  );
  s.cylinder(-1.94, 1.246, -1.46, 0.191, 0.443, 0xfff1da);
  s.cylinder(-1.94, 1.468, -1.46, 0.173, 0.008, 0x31170d);
  s.ring(-2.132, 1.251, -1.459, 0.101, 0.033, 0xfff1da);
  s.sign(
    -1.94,
    1.24,
    -1.267,
    0.203,
    0.207,
    "K",
    "#fcf4e8",
    "#180c09",
    "italic Georgia",
  );
  s.at(-2.37, 1.005, -2.1, 0, () => pot(s, 0, 0, 0.74));
  // Three physical prints in the studio. The typography is original.
  s.at(-5.86, 0, 0.22, half, () => {
    prints.forEach((_, i) => {
      const x = (i - 1) * 2.08;
      s.box(x, 2.29, 0, 1.91, 2.51, 0.12, 0x050918);
      s.wall(
        x,
        2.29,
        0.066,
        1.785,
        2.38,
        (ctx, w, h) => {
          paintPrint(ctx, i, h);
        },
        0,
        false,
      );
    });
  });
  for (let i = 0; i < 2; i++)
    s.at(4.91, 0, -2.8 + i * 1.34, -half, () => {
      s.box(0, 1.56, 0, 1.17, 3.12, 1.05, dark);
      for (let j = 0; j < 16; j++) {
        s.box(0, 0.22 + j * 0.18, 0.542, 1.03, 0.133, 0.05, 0x32405c);
        for (let k = 0; k < 6; k++)
          s.box(
            k * 0.062 - 0.42,
            0.22 + j * 0.18,
            0.571,
            0.035,
            0.039,
            0.021,
            s.rand() < 0.46 ? teal : 0xff9754,
            s.light,
          );
        s.box(0.23, 0.22 + j * 0.18, 0.572, 0.44, 0.037, 0.012, dark);
      }
      s.sign(0, 3.24, 0.55, 1.16, 0.22, i ? "WRITING" : "GITHUB");
      s.hit(
        i ? "Writing" : "GitHub fingerprint",
        i ? "/writing" : "/os?app=print",
        0,
        1.57,
        0.51,
        1.22,
        3.3,
      );
      s.block(0, 0, 1.3, 1.17);
    });
  pot(s, -4.78, -3.08, 1.59);
  pot(s, 4.84, 3.64, 1.55);
  s.at(4.98, 0, 1.68, -half, () => {
    s.box(0, 0.57, 0, 2.2, 1.14, 0.76, 0x48241e, s.wood);
    for (let j = 0; j < 19; j++)
      s.box(
        -0.94 + j * 0.1,
        1.37,
        0,
        0.09,
        0.4 + s.rand() * 0.17,
        0.46,
        [0xddd9b0, 0x916c53, 0x345153, 0xed6c48][j % 4],
      );
    s.sign(
      0,
      0.74,
      0.4,
      1.78,
      0.35,
      "Seasons",
      "#191924",
      "#ffd7a0",
      "italic Georgia",
    );
    s.hit("Seasons", "/seasons", 0, 1, 0.28, 2.26, 1.75, 0.58);
    s.block(0, 0, 2.28, 0.9);
  });
}
