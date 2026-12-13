import * as T from "three";
import { SetDesign, dark, brass } from "./kit";
const half = Math.PI / 2;

function cityWindow(s: SetDesign, w: number) {
  const n = s.room === "after-hours";
  s.wall(0, 2.14, -0.03, w, 4.25, (c, W, H) => {
    const grad = c.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#080e26");
    grad.addColorStop(0.54, n ? "#97517e" : "#365497");
    grad.addColorStop(0.75, n ? "#ec6459" : "#f09672");
    grad.addColorStop(1, "#192543");
    c.fillStyle = grad;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = "rgba(255,255,234," + s.rand() + ")";
      c.fillRect(W * s.rand(), H * s.rand(), 1.8, 1.8);
    }
    c.fillStyle = "#fff1c7";
    c.shadowColor = "#ffca8d";
    c.shadowBlur = 28;
    c.beginPath();
    c.arc(W * 0.68, H * 0.29, Math.min(W, H) * 0.077, 0, 7);
    c.fill();
    c.shadowBlur = 0;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < W;) {
        const a = 8 + s.rand() * 36,
          b = H * (0.5 + 0.13 * i - 0.19 * s.rand());
        c.fillStyle = ["#333b64", "#18253e", "#081322"][i];
        c.fillRect(j, b, a, H);
        for (let k = j + 3; k < j + a - 2; k += 5)
          for (let y = b + 3; y < H; y += 7)
            if (s.rand() < 0.29) {
              c.fillStyle = s.rand() < 0.6 ? "#cab193" : "#709dd1";
              c.fillRect(k, y, 2.7, 2);
            }
        j += a;
      }
  });
  for (let i = 0; i <= 6; i++)
    s.box(w * (i / 6 - 0.5), 2.15, 0.04, 0.066, 4.3, 0.14, dark);
  for (const y of [0.18, 1, 3.63, 4.15])
    s.box(0, y, 0.05, w, 0.068, 0.16, dark);
  for (let i = 0; i < 12; i++) {
    const x = (s.rand() - 0.5) * w;
    s.box(x, 0.65, 0.08, 0.3, 0.28 + s.rand() * 0.85, 0.07, 0x10152a);
  }
}
export function pot(s: SetDesign, x: number, z: number, k = 1) {
  s.shadow(x, z, 1.25 * k, 1.25 * k);
  s.cylinder(x, 0.31 * k, z, 0.29 * k, 0.62 * k, 0x544139);
  s.cylinder(x, 0.61 * k, z, 0.315 * k, 0.09 * k, brass, s.gloss);
  for (let i = 0; i < 24; i++) {
    const angle = s.rand() * 6.28,
      t = s.rand() * 0.37 * k;
    s.at(x, 0.65 * k, z, angle, () => {
      s.ball(
        t,
        0.45 * k + s.rand() * 0.43 * k,
        0,
        0.18 * k,
        (0.68 + s.rand() * 0.6) * k,
        0.064 * k,
        i % 2 ? 0x387554 : 0x68945c,
        s.plain,
        -t * 2,
      );
    });
  }
  s.block(x, z, 0.5 * k, 0.5 * k);
}
export function shell(s: SetDesign) {
  const pub = s.room === "pub",
    os = s.room === "os",
    accent = pub ? 0xffaf55 : os ? 0x7edfff : 0xff3067;
  const wood = pub ? 0x522416 : os ? 0x463533 : 0x292436;
  s.scene.background = new T.Color(0x070c1c);
  s.scene.fog = new T.FogExp2(pub ? 0x25100b : os ? 0x111935 : 0x220f24, 0.036);
  const fill = new T.HemisphereLight(
    pub ? 0xffe0bd : 0xe4eaff,
    0x9688b2,
    pub ? 1.42 : 1.62,
  );
  s.scene.add(fill);
  const spot = new T.SpotLight(
    pub ? 0xffc582 : os ? 0xffdfc3 : 0xffe3e5,
    46,
    14,
    1.04,
    0.86,
    1.52,
  );
  spot.position.set(-1.3, 4, 1.55);
  spot.target.position.set(0, 0, -1.65);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.00032;
  spot.shadow.normalBias = 0.012;
  s.scene.add(spot, spot.target);
  s.box(0, 4.39, 0, 12.3, 0.22, 10.5, pub ? 0x321812 : 0x191923);
  s.box(0, -0.135, 0, 12.4, 0.13, 10.5, dark);
  for (let j = 0; j < 34; j++)
    for (let k = -2; k <= 2; k++) {
      const x = (k + (j % 2) * 0.5) * 3;
      s.box(
        x,
        -0.049,
        j * 0.3 - 4.95,
        2.994,
        0.096,
        0.295,
        wood + Math.floor(s.rand() * 14) * 0x010101,
        s.wood,
      );
    }
  for (let i = 0; i < 4; i++)
    s.at(
      [0, -6, 6, 0][i],
      0,
      [-5, 0, 0, 5][i],
      [0, half, -half, Math.PI][i],
      () => {
        const w = i === 0 || i === 3 ? 12 : 10;
        if ((i === 0 && !pub) || (i === 2 && os)) cityWindow(s, w);
        else {
          const col = pub ? 0x174335 : os ? 0x192434 : 0x311d33;
          if (i === 3) {
            for (const side of [-1, 1])
              s.box(side * 3.65, 2.14, -0.11, 4.7, 4.3, 0.22, col);
            s.box(0, 3.79, -0.11, 2.65, 1.06, 0.22, col);
          } else s.box(0, 2.14, -0.11, w, 4.32, 0.22, col);
          for (let j = -w / 2 + 0.28; j < w / 2; j += 0.56) {
            if (i === 3 && Math.abs(j) < 1.6) continue;
            s.box(j, 0.5, 0.03, 0.55, 1, 0.08, wood, s.wood);
            s.box(j - 0.26, 0.5, 0.076, 0.042, 1, 0.07, brass, s.gloss);
            if (!pub) s.box(j, 2.48, 0.02, 0.028, 2.83, 0.05, 0x090d1e);
          }
        }
        for (const y of [4.13, 4.23, ...(i === 3 ? [] : [0.1, 1.04])])
          s.box(0, y, 0.085, w, 0.094, 0.18, wood, s.wood);
        s.box(0, 4.02, 0.08, w, 0.023, 0.055, accent, s.light);
      },
    );
  for (const x of [-5.83, -3, 0, 3, 5.83])
    s.box(x, 4.16, 0, 0.18, 0.32, 10, wood, s.wood);
  for (const z of [-4.78, -1.65, 1.55, 4.79])
    s.box(0, 4.015, z, 12, 0.2, 0.19, wood, s.wood);
  for (const x of [-4.84, 4.84]) {
    s.shadow(x, 0, 2.4, 16);
    if (!pub) {
      s.box(x, 3.89, 0, 0.06, 0.065, 8, accent, s.light);
      s.point(x, 2.88, -0.5, accent, 6, 6);
    }
  }
  for (const x of [-1.34, 1.34])
    s.box(x, 1.64, 4.97, 0.16, 3.28, 0.26, brass, s.gloss);
  s.box(0, 3.29, 4.97, 2.85, 0.16, 0.26, brass, s.gloss);
  s.at(0, 0, 4.86, Math.PI, () => {
    s.sign(0, 3.58, 0, 1.55, 0.32, "THAMES  ↗", "#102820", "#fff8c5");
    s.hit("Return to the Thames", "exit", 0, 1.8, 0, 2.6, 3.8);
  });
  // Doors swing inwards around their hinges as the camera crosses the threshold.
  for (const sign of [-1, 1]) {
    const hinge = new T.Group();
    hinge.position.set(1.265 * sign, 0, 5);
    s.scene.add(hinge);
    function panel(
      y: number,
      width: number,
      height: number,
      z: number,
      color: number,
    ) {
      const m = new T.Mesh(
        new T.BoxGeometry(width, height, 0.095),
        new T.MeshStandardMaterial({ color, roughness: 0.5 }),
      );
      m.position.set(-sign * 0.637, y, z);
      hinge.add(m);
      m.receiveShadow = true;
    }
    panel(1.6, 1.27, 3.2, 0, wood);
    for (const k of [-1, 1]) {
      panel(1.88, 1.04, 2.11, 0.05 * k, brass);
      panel(1.88, 0.97, 2.04, 0.066 * k, pub ? 0x18362b : 0x121424);
      panel(0.42, 1.01, 0.56, 0.04 * k, 0x24151b);
      panel(2.52, 0.94, 0.03, 0.096 * k, brass);
      const knob = new T.Mesh(
        new T.SphereGeometry(0.084, 14, 10),
        new T.MeshStandardMaterial({ color: brass }),
      );
      knob.position.set(-sign * 1.08, 1.25, 0.16 * k);
      hinge.add(knob);
    }
    s.animate.push((_, entry) => {
      hinge.rotation.y =
        -sign *
        1.52 *
        Math.sin(Math.min(1, entry * 1.7) * Math.PI * 0.5) *
        (1 - Math.max(0, (entry - 0.82) / 0.18));
    });
  }
  return fill;
}
export function lamp(
  s: SetDesign,
  x: number,
  y: number,
  z: number,
  tint: number,
) {
  s.cylinder(x, (4 + y) / 2, z, 0.017, 4 - y, 0x261817);
  s.cylinder(x, y + 0.18, z, 0.085, 0.3, brass, s.gloss);
  s.ball(x, y, z, 0.63, 0.3, 0.63, 0x285542, s.gloss);
  s.cylinder(x, y - 0.056, z, 0.329, 0.07, brass, s.gloss);
  s.ball(x, y - 0.101, z, 0.49, 0.13, 0.49, 0xffdf92, s.light);
  s.halo(x, y - 0.16, z, tint, 1.94, 0.44);
}
