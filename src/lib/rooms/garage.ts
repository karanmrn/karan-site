import * as T from "three";
import { SetDesign, brass } from "./kit";
const half = Math.PI / 2;
const scarlet = 0xeb1827,
  carbon = 0x090a14,
  gold = 0xf6e237;

function racer(s: SetDesign) {
  s.shadow(-0.16, 0, 8, 3.65);
  s.box(0, 0.18, 0, 3.45, 0.115, 1.64, carbon);
  s.box(-0.31, 0.25, 0, 4.24, 0.18, 0.46, scarlet, s.gloss);
  s.ball(0.54, 0.483, 0, 3.24, 0.63, 1.28, scarlet, s.gloss);
  s.ball(1.23, 0.66, 0, 1.75, 0.72, 0.43, scarlet, s.gloss);
  s.box(0.735, 1.01, 0, 0.32, 0.21, 0.26, scarlet, s.gloss);
  s.box(0.565, 1.026, 0, 0.04, 0.115, 0.18, carbon);
  s.box(0.75, 1.136, 0, 0.54, 0.036, 0.06, gold);
  // The roll hoop, wing and suspension stay readable from both sides.
  s.box(0.72, 0.964, 0, 0.275, 0.044, 0.83, carbon);
  s.box(0.15, 0.804, 0, 0.127, 0.266, 0.42, carbon, s.gloss, 0, 0, 0.28);
  s.box(1.21, 0.912, 0, 1.07, 0.194, 0.057, scarlet, s.gloss, 0, 0, -0.22);
  s.box(-1.12, 0.54, 0, 1.77, 0.033, 0.144, 0xffecb7, s.gloss, 0, 0, 0.168);
  s.box(2.36, 0.47, 0, 0.049, 0.214, 0.161, 0xff2924, s.light);
  s.halo(2.43, 0.52, 0, 0xff0e16, 0.7);
  for (let j = -4; j <= 4; j++)
    s.box(
      1.81,
      0.174,
      j * 0.149,
      0.74,
      0.145,
      0.025,
      carbon,
      s.plain,
      0,
      0,
      0.18,
    );

  s.ball(-0.21, 0.76, 0, 1.21, 0.204, 0.64, carbon);
  s.ring(-0.17, 0.94, 0, 0.407, 0.041, 0x282137, s.gloss, half);
  s.box(-0.56, 0.746, 0, 0.038, 0.39, 0.055, carbon);
  s.box(-1.32, 0.465, 0, 2.52, 0.17, 0.316, scarlet, s.gloss, 0, 0, 0.168);
  s.box(-1.467, 0.537, 0, 1.5, 0.022, 0.095, gold, s.gloss, 0, 0, 0.168);
  for (let i = 0; i < 3; i++)
    s.box(
      -2.52 + i * 0.141,
      0.114 + i * 0.076,
      0,
      0.16,
      0.053,
      1.94,
      i === 1 ? scarlet : carbon,
      s.gloss,
      0,
      0,
      0.18,
    );
  s.box(2.09, 0.64, 0, 0.11, 0.93, 0.065, carbon);
  s.box(2.11, 1.05, 0, 0.51, 0.08, 1.26, carbon);
  s.box(2.26, 1.19, 0, 0.25, 0.098, 1.26, scarlet, s.gloss, 0, 0, 0.26);
  for (const side of [-1, 1]) {
    s.box(-2.38, 0.2, side * 0.955, 0.6, 0.23, 0.05, scarlet);
    s.box(2.09, 0.948, side * 0.638, 0.57, 0.54, 0.057, carbon, s.gloss);
    s.at(2.09, 0.991, side * 0.673, side === 1 ? 0 : Math.PI, () => {
      s.sign(0, 0, 0, 0.505, 0.27, "SZN", "#10111c", "#fdf0cf", "italic Arial");
    });
    s.box(2.09, 1.217, side * 0.638, 0.584, 0.024, 0.068, scarlet);
    s.box(
      0.197,
      0.853,
      side * 0.329,
      0.065,
      0.286,
      0.066,
      carbon,
      s.gloss,
      0,
      0,
      -0.18,
    );
    s.box(-0.256, 0.787, side * 0.399, 0.49, 0.032, 0.1, scarlet);
    s.box(0.08, 0.219, side * 0.832, 2.42, 0.019, 0.031, 0xf8ba50);
    for (let j = 0; j < 10; j++)
      s.box(
        0.349 + j * 0.056,
        0.746 - j * 0.003,
        side * 0.218,
        0.02,
        0.04,
        0.149,
        carbon,
        s.plain,
        0,
        0,
        -0.39,
      );
    for (let j = 0; j < 3; j++)
      s.box(
        -0.39 + j * 0.086,
        0.412,
        side * 0.75,
        0.048,
        0.317,
        0.038,
        carbon,
        s.gloss,
        0,
        0,
        -0.382,
      );
    s.box(-2.381, 0.302, side * 0.954, 0.46, 0.02, 0.05, 0xf6e5d4);

    s.ball(0.25, 0.44, side * 0.55, 2.27, 0.42, 0.505, scarlet, s.gloss);
    s.box(-0.696, 0.457, side * 0.548, 0.06, 0.18, 0.31, carbon);
    s.at(0.31, 0.43, side * 0.809, side === 1 ? 0 : Math.PI, () => {
      s.sign(0, 0, 0, 0.59, 0.254, "44", "#cb1022", "#fffbdd", "italic Arial");
    });
    s.box(-0.32, 0.775, 0.459 * side, 0.12, 0.049, 0.42, scarlet);
    s.box(-0.35, 0.822, 0.641 * side, 0.18, 0.1, 0.14, carbon);
    for (const x of [-1.731, 1.734]) {
      const z = 0.861 * side;
      s.box(x, 0.376, 0.433 * side, 0.098, 0.069, 0.836, carbon);
      for (const dir of [-1, 1])
        s.box(
          x + dir * 0.183,
          0.484,
          0.433 * side,
          0.058,
          0.052,
          0.92,
          carbon,
          s.plain,
          0,
          side * -dir * 0.56,
        );

      const d = x < 0 ? 0.337 : 0.44;
      s.cylinder(x, 0.423, z, 0.426, d, 0x0c0c14, s.plain, half);
      const face = z + side * (d * 0.5 + 0.006);
      s.cylinder(x, 0.423, face, 0.24, 0.03, 0x333341, s.gloss, half);
      s.cylinder(x, 0.423, face, 0.128, 0.042, carbon, s.gloss, half);
      s.cylinder(x, 0.423, face, 0.054, 0.05, brass, s.gloss, half);
      for (const f of [-1, 1])
        s.ring(x, 0.423, z + (f * d) / 2, 0.344, 0.009, 0xffd027, s.light);
      for (let j = 0; j < 12; j++)
        s.box(
          x,
          0.423,
          face + 0.018 * side,
          0.395,
          0.017,
          0.014,
          0x171626,
          s.plain,
          0,
          0,
          (j * Math.PI) / 12,
        );
      s.ring(x, 0.423, face, 0.255, 0.009, 0x989da4);
      for (let j = 0; j < 6; j++)
        s.ball(
          x + 0.085 * Math.cos((j * Math.PI) / 3),
          0.423 + 0.085 * Math.sin((j * Math.PI) / 3),
          face + side * 0.028,
          0.022,
          0.022,
          0.022,
          0xbac2cd,
          s.gloss,
        );
      s.shadow(x, z, 1.54, 0.98);
    }
  }
  s.hit(
    "Formula 1 · Pit wall",
    "/after-hours?mode=garage",
    -0.09,
    0.65,
    0,
    5.15,
    1.25,
    2.16,
  );
  s.block(-0.08, 0, 5.18, 2.263);
}
export function garage(s: SetDesign) {
  const neon = 0xff3150;
  s.point(2.8, 2.3, -1.8, 0xff1039, 10, 6);
  s.point(-2.26, 2.9, -0.55, 0x925eff, 8, 6);
  s.box(0, 0.009, -1, 7.54, 0.014, 4.89, 0x171428, s.gloss);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 24; j++)
      s.box(
        side * 3.59,
        0.022,
        -3.14 + j * 0.185,
        0.188,
        0.009,
        0.088,
        j % 2 ? 0xbb3939 : 0xccc5b9,
        s.plain,
        0,
        -0.418,
      );
    s.box(side * 3.79, 0.035, -1, 0.052, 0.051, 4.88, carbon);
  }
  s.sign(
    0,
    0.029,
    1.067,
    1.538,
    0.308,
    "P I T    4 4",
    "#100b14",
    "#fff3ca",
    "italic Arial",
    -half,
  );

  for (const z of [1.31, -3.31])
    s.box(0, 0.023, z, 7.41, 0.01, 0.034, neon, s.light);
  s.at(0.14, 0.026, -0.91, -0.25, racer.bind(null, s));
  for (const x of [-3.44, 3.44]) {
    s.box(x, 2.13, -4.55, 0.15, 4.13, 0.15, carbon);
    s.box(x, 2.13, -4.466, 0.074, 4.13, 0.05, neon, s.light);
    for (const z of [-2.72, 0.42])
      s.box(x, 3.73, z, 0.041, 0.67, 0.041, carbon);
    s.box(x, 3.43, -1.15, 0.067, 0.047, 3.21, 0xffb9ec, s.light);
  }
  for (const z of [-2.72, 0.42])
    s.box(0, 3.43, z, 6.91, 0.051, 0.067, 0xffb9ec, s.light);
  s.sign(
    0,
    2.586,
    -4.55,
    4.38,
    0.93,
    "AFTER HOURS",
    "#160d27",
    "#ff4771",
    "italic Arial",
  );
  s.halo(0, 2.59, -4.31, neon, 5, 0.34);
  s.hit(
    "Favourite songs",
    "/after-hours?mode=radio",
    0,
    2.58,
    -4.49,
    4.48,
    1.1,
  );
  s.at(0, 0, -4.43, 0, () => {
    s.sign(
      0,
      1.87,
      0,
      2.74,
      0.34,
      "♫  KARAN RADIO",
      "#190e2c",
      "#ffced8",
      "bold monospace",
    );
    s.hit("Favourite songs", "/after-hours?mode=radio", 0, 1.87, 0, 2.8, 0.44);
  });
  s.at(-5.4, 0, 0.27, half, () => {
    s.block(0, 0, 4.08, 1.16);
    s.box(0, 0.5, 0, 4, 1, 1.03, 0x7a3726, s.wood);
    for (let j = -23; j < 24; j++)
      s.box(
        j * 0.08,
        0.488,
        0.538,
        0.057,
        0.77,
        0.07,
        [0x985c44, 0xd99555, 0x613d4a, 0x132841][Math.abs(j) % 4],
      );
    for (const x of [-1.57, 1.57]) {
      s.box(x, 1.63, 0.03, 0.675, 1.29, 0.64, carbon);
      for (const h of [1.4, 1.95]) {
        s.cylinder(x, h, 0.361, 0.226, 0.047, 0x332947, s.gloss, half);
        s.ring(x, h, 0.393, 0.212, 0.021, 0xff5d2d, s.gloss);
        s.cylinder(x, h, 0.39, 0.09, 0.052, carbon, s.gloss, half);
      }
    }
    s.box(0, 1.11, 0, 1.47, 0.191, 0.932, brass, s.wood);
    s.cylinder(-0.166, 1.213, 0, 0.43, 0.028, carbon, s.gloss);
    s.cylinder(-0.166, 1.23, 0, 0.154, 0.022, neon, s.light);
    s.box(0.35, 1.29, 0.05, 0.026, 0.022, 0.595, 0xbcb0e3, s.gloss, 0, -0.46);
    const arm = new T.Mesh(
      new T.BoxGeometry(0.084, 0.013, 0.018),
      new T.MeshBasicMaterial({ color: 0xffd8a0 }),
    );
    const vinyl = new T.Group();
    vinyl.position.set(-0.166, 1.252, 0);
    arm.position.x = 0.073;
    vinyl.add(arm);
    s.parent.add(vinyl);
    s.animate.push((t) => {
      vinyl.rotation.y = t * 2.4;
    });
    s.sign(
      0,
      2.53,
      -0.335,
      2.68,
      0.55,
      "LondonMaxxing",
      "#100c21",
      "#fe9b6a",
      "italic Georgia",
    );
    s.hit(
      "Karan Radio",
      "/after-hours?mode=radio",
      0,
      1.65,
      0.14,
      4,
      2.41,
      0.93,
    );
  });
  s.at(5.42, 0, -0.17, -half, () => {
    s.box(0, 0.49, 0, 1.57, 0.98, 1.11, carbon);
    s.box(0, 1.01, 0, 1.68, 0.06, 1.16, 0xffce61, s.light);
    s.ball(0, 1.528, 0, 1.02, 1.01, 1.03, gold, s.gloss);
    s.cylinder(0, 1.285, 0, 0.47, 0.37, gold, s.gloss);
    s.ball(0, 1.599, 0.25, 0.996, 0.42, 0.763, 0x171223, s.gloss);
    s.cylinder(0, 1.113, 0, 0.5, 0.106, 0x461a88);
    s.sign(
      0,
      0.56,
      0.562,
      1.3,
      0.47,
      "LEWIS  /  44",
      "#120e21",
      "#fff735",
      "italic Arial",
    );
    s.wall(0, 2.87, -0.45, 1.83, 1.61, (c, w, h) => {
      c.fillStyle = "#6d2887";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#ffed52";
      c.font = "italic 900 652px Arial";
      c.textAlign = "center";
      c.fillText("44", w / 2, h * 0.78);
      c.font = "42px monospace";
      c.fillText("LEWIS HAMILTON", w / 2, h * 0.917);
    });
    s.hit("Lewis Hamilton · 44", "lewis", 0, 2, 0, 1.93, 3.54, 1.35);
    s.block(0, 0, 1.7, 1.23);
  });
  s.at(0, 0, 4.8, Math.PI, () => {
    s.box(-3.48, 2.65, 0, 1.99, 1.29, 0.13, 0xe8ebf4);
    s.box(-3.48, 2.41, 0.068, 0.85, 0.53, 0.04, 0xb61e10);
    s.ring(-3.48, 2.186, 0.41, 0.321, 0.021, neon, s.light, half);
    for (let i = 0; i < 13; i++) {
      const a = (i * Math.PI) / 6.5;
      s.box(
        -3.48 + Math.cos(a) * 0.265,
        1.963,
        0.41 + Math.sin(a) * 0.265,
        0.014,
        0.434,
        0.014,
        0xeeeeff,
      );
    }
    s.hit(
      "Shoot free throws",
      "/after-hours?mode=court",
      -3.48,
      2.45,
      0.33,
      2,
      2,
      0.62,
    );
    s.sign(
      3.42,
      2.38,
      0.12,
      2.51,
      0.96,
      "00:00",
      "#130d22",
      "#ff2562",
      "bold monospace",
    );
    s.hit(
      "Midnight",
      "/after-hours?mode=midnight",
      3.42,
      2.38,
      0.12,
      2.51,
      1.1,
    );
  });
  s.at(-4.76, 0, -4.6, 0.22, () => {
    s.sign(
      0,
      2.35,
      0.2,
      1.62,
      1.18,
      "Postcards",
      "#503360",
      "#fbecbc",
      "italic Georgia",
    );
    s.hit(
      "Make a postcard",
      "/after-hours?mode=postcard",
      0,
      2.35,
      0.2,
      1.62,
      1.18,
    );
  });
  s.at(4.69, 0, -4.62, -0.55, () => {
    s.sign(0, 2.31, 0.11, 1.69, 0.61, "Apartment ↗", "#091126", "#fff1ca");
    s.hit("Apartment", "/after-hours?mode=flat", 0, 2.31, 0.11, 1.69, 0.61);
  });
}
