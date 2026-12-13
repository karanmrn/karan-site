import { featured, projectLink } from "@/data/featured";
import { paintPrint, prints } from "./prints";
import { SetDesign, dark } from "./kit";
import { pot } from "./shell";
const half = Math.PI / 2;
export function studio(s: SetDesign) {
  const silver = 0x8a9db1,
    teal = 0x61ffc9;
  s.point(-1, 2, -2.5, 0x4fdfff, 5, 5);
  s.point(2, 1.5, -2.3, 0x954aff, 5, 5);
  s.point(-3, 2, 2.64, 0xffac68, 5, 4.6);
  s.shadow(0, -1.64, 9.2, 3.9);
  s.box(0, 0.94, -1.86, 5.91, 0.129, 1.64, 0xa06b40, s.wood);
  s.box(0, 0.865, -1.12, 5.65, 0.023, 0.032, teal, s.light);
  s.box(0, 1.011, -1.69, 3.13, 0.016, 1.04, 0x152232);
  s.block(0, -1.86, 5.91, 1.64);
  for (const v of [-1, 1]) {
    s.box(2.62 * v, 0.44, -1.86, 0.37, 0.92, 1.38, dark);
    s.box(2.62 * v, 0.44, -1.14, 0.03, 0.85, 0.014, teal, s.light);
    s.box(2.62 * v, 0.025, -1.86, 0.52, 0.05, 1.51, dark);
    s.cylinder(2.5 * v, 1.3, -2, 0.158, 0.58, dark);
    s.ring(2.5 * v, 1.58, -2, 0.144, 0.015, 0x5fffe3, s.light, half);
    s.hit("LondonMaxxing", "spotify", 2.5 * v, 1.3, -2, 0.44, 0.68, 0.46);
  }
  for (const i of [-1, 0, 1]) {
    const listTop = 255,
      rowHeight = 142;
    const wide = i === 0 ? 1.87 : 1.31,
      height = i === 0 ? 1.14 : 1;
    s.at(i * 1.58, 0, i === 0 ? -2.19 : -1.93, -i * 0.36, () => {
      s.box(0, 1.21, 0, 0.13, 0.43, 0.128, silver, s.gloss);
      s.box(0, 1.027, 0, 0.5, 0.044, 0.41, silver, s.gloss);
      s.box(0, 1.925, 0, wide + 0.05, height + 0.05, 0.075, 0x040611);
      s.wall(0, 1.925, 0.04, wide, height, (c, w, h) => {
        const grad = c.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#080c20");
        grad.addColorStop(0.44, i ? "#121e35" : "#202257");
        grad.addColorStop(1, i ? "#25345a" : "#8663ff");
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#a5f4ff";
        c.font = "29px monospace";
        c.fillText(
          ["01    /    TERMINAL", "02    /    KARAN OS", "03    /    WORK"][
            i + 1
          ],
          52,
          70,
        );
        if (i === -1) {
          c.font = "52px monospace";
          [
            "$ cd karanszn",
            "$ ls",
            "  pubmaxx",
            "  firstmate",
            "  kstack",
            "$ _",
          ].forEach((v, k) => {
            c.fillStyle = k < 2 || k === 5 ? "#65ffc0" : "#edffe8";
            c.fillText(v, 58, 183 + k * 83);
          });
        } else if (i === 1) {
          c.fillStyle = "#fff6e4";
          c.font = "italic 124px Georgia";
          c.fillText("Projects", 49, 201);
          c.font = "72px Arial";
          featured.forEach(({ name }, j) => {
            const y = listTop + 30 + j * rowHeight;
            c.fillStyle = "#ffffff30";
            c.fillRect(54, y - 30, w - 110, 2);
            c.fillStyle = ["#ff5a5f", "#b79eff", "#7bf6ce"][j];
            c.beginPath();
            c.arc(95, y + 39, 22, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = "#fff8ea";
            c.fillText(name, 159, y + 64);
            c.fillText("↗", w - 130, y + 64);
          });
        } else {
          const sky = c.createLinearGradient(0, 0, 0, h);
          sky.addColorStop(0, "#132348");
          sky.addColorStop(0.54, "#3e4587");
          sky.addColorStop(0.98, "#ffa965");
          c.fillStyle = sky;
          c.fillRect(0, 0, w, h);
          c.fillStyle = "#ffe7be";
          c.beginPath();
          c.arc(802, 178, 87, 0, Math.PI * 2);
          c.fill();
          for (let n = 0; n < 10; n++) {
            const y = 290 + n * 27;
            c.beginPath();
            c.moveTo(0, y);
            c.bezierCurveTo(225, y - 148, 434, y + 226, 960, y - 108);
            c.lineTo(960, h);
            c.lineTo(0, h);
            c.closePath();
            c.fillStyle = [
              "#ce92a0",
              "#ae6a94",
              "#825d92",
              "#674982",
              "#3c386a",
              "#312c5c",
              "#282853",
              "#1f244d",
              "#191f42",
              "#121e37",
            ][n];
            c.fill();
          }
          c.fillStyle = "#fff6e4";
          c.font = "italic 136px Georgia";
          c.fillText("Karan OS", 58, 219, 615);
          c.fillStyle = "#09132aee";
          c.beginPath();
          c.roundRect(55, 393, 845, 121, 56);
          c.fill();
          c.strokeStyle = "#aeefdf";
          c.lineWidth = 6;
          c.beginPath();
          c.arc(126, 448, 23, 0, Math.PI * 2);
          c.moveTo(143, 465);
          c.lineTo(165, 487);
          c.stroke();
          c.font = "46px Arial";
          c.fillStyle = "#fff8e9";
          c.fillText("Search Karan OS", 208, 470);
          c.font = "45px monospace";
          c.fillText("↗", 794, 469);
        }
      });
      if (i === 1) {
        // Map the painted rows into the monitor’s local coordinates.
        const pixel = wide / 960;
        const top = 1.925 + height / 2;
        const header = listTop * pixel;
        s.hit(
          "All projects",
          "/projects",
          0,
          top - header / 2,
          0.04,
          wide,
          header,
          0.006,
        );
        featured.forEach(({ name }, j) => {
          const rowTop = header + j * rowHeight * pixel;
          const size =
            j === featured.length - 1 ? height - rowTop : rowHeight * pixel;
          s.hit(
            name,
            projectLink(name),
            0,
            top - rowTop - size / 2,
            0.04,
            wide,
            size,
            0.006,
          );
        });
      } else {
        s.hit(
          i === 0 ? "Search Karan OS" : "Terminal",
          i === 0 ? "guide" : "/os?app=terminal",
          0,
          1.925,
          0.04,
          wide,
          height,
        );
      }
    });
  }
  s.hit("Search Karan OS", "guide", 0, 1.05, -1.419, 1.22, 0.18, 0.46);
  s.box(0, 1.044, -1.419, 1.15, 0.048, 0.36, silver, s.gloss);
  for (let i = -7; i <= 7; i++)
    for (let k = 0; k < 5; k++)
      s.box(
        i * 0.074,
        1.075,
        -1.286 - k * 0.065,
        0.063,
        0.016,
        0.056,
        i === -7 && k === 4 ? 0xffae21 : dark,
      );
  s.ball(0.83, 1.076, -1.41, 0.145, 0.12, 0.25, silver);
  s.cylinder(-1.12, 1.142, -1.403, 0.103, 0.257, 0xece2ca);
  s.cylinder(-1.12, 1.273, -1.403, 0.089, 0.007, 0x371a10);
  s.ring(-1.226, 1.153, -1.403, 0.058, 0.018, 0xe6d7c0);
  s.sign(
    -1.12,
    1.151,
    -1.295,
    0.098,
    0.097,
    "K",
    "#ebdecd",
    "#101727",
    "bold Arial",
  );
  for (let i = 0; i < 12; i++)
    s.box(-1.97 + i * 0.021, 1.131, -1.124, 0.01, 0.062, 0.01, dark);
  for (let i = 0; i < 3; i++)
    s.box(
      1.354,
      1.04 + i * 0.047,
      -1.445,
      0.398,
      0.045,
      0.285,
      [0x151928, 0x764c29, 0x222326][i],
      s.plain,
      0,
      i * 0.081,
    );
  s.sign(
    1.354,
    1.16,
    -1.45,
    0.339,
    0.187,
    "Notes",
    "#172230",
    "#dec3a1",
    "italic Georgia",
    -half,
  );
  s.hit("Writing", "/writing", 1.354, 1.16, -1.45, 0.434, 0.246, 0.302);

  s.box(-1.85, 1.109, -1.33, 0.46, 0.202, 0.4, silver, s.gloss);
  s.ball(-1.69, 1.108, -1.127, 0.016, 0.016, 0.016, teal, s.light);
  s.hit("Agent lab", "/os?app=lab", -1.85, 1.16, -1.3, 0.56, 0.35, 0.41);
  s.ball(1.94, 1.28, -1.34, 0.42, 0.42, 0.42, 0x827fff, s.light);
  s.halo(1.94, 1.29, -1.08, 0x73cbff, 1.06, 0.82);
  s.hit("Ask Evie", "evie", 1.94, 1.28, -1.34, 0.62, 0.61, 0.61);
  // Three physical prints in the studio. The typography is original.
  s.at(-5.86, 0, 0.22, half, () => {
    prints.forEach(([a, b], i) => {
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
      s.hit(a + " " + b, "fan" + i, x, 2.29, 0.13, 1.94, 2.54);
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
  s.at(0, 0, 4.84, Math.PI, () => {
    for (const side of [-1, 1]) {
      const x = side * 3.6;
      s.box(x, 1.99, 0, 3.04, 1.93, 0.13, dark);
      s.wall(x, 1.99, 0.075, 2.96, 1.84, (c, w, h) => {
        c.fillStyle = "#0a1823";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#fef3d6";
        c.font = "italic 86px Georgia";
        c.fillText(
          side > 0 ? "Thinking room" : "GitHub Underground",
          35,
          115,
          883,
        );
        for (let j = 0; j < 5; j++) {
          const col = ["#ff967a", "#4bb6ff", "#cb72ff", "#eeff38", "#41df9c"][
            j
          ];
          c.strokeStyle = col;
          c.fillStyle = col;
          c.lineWidth = 8;
          c.beginPath();
          for (let i = 0; i < 7; i++) {
            const y = 221 + s.rand() * 280;
            c.lineTo(i * 135 + 62, y);
            c.fillRect(i * 135 + 53, y - 8, 16, 16);
          }
          c.stroke();
        }
      });
      s.hit(
        side > 0 ? "Thinking room" : "GitHub Underground",
        side > 0 ? "/os?app=graph" : "/os?app=map",
        x,
        1.99,
        0.17,
        3,
        2,
      );
    }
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
