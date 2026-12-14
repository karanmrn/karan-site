// Static geometry batches. All landmarks share the same waterline (y=0).
export type Vec = [number, number, number];
export function random(seed: number) {
  const next = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  next.state = () => seed;
  return next;
}
export class City {
  triangles: number[] = [];
  lamps: number[] = [];
  lines: number[] = [];
  rand = random(177);
  origin: Vec = [0, 0, 0];
  yaw = 0;
  move(x: number, y = 0, z = 0, angle = 0) {
    this.origin = [x, y, z];
    this.yaw = angle;
  }
  point([x, y, z]: Vec): Vec {
    const c = Math.cos(this.yaw),
      s = Math.sin(this.yaw),
      [a, b, d] = this.origin;
    return [a + x * c - z * s, b + y, d + x * s + z * c];
  }
  colour(hex: number, k = 1): Vec {
    return [
      (((hex >> 16) & 255) * k) / 255,
      (((hex >> 8) & 255) * k) / 255,
      ((hex & 255) * k) / 255,
    ];
  }
  face(a: Vec, b: Vec, c: Vec, d: Vec, hex: number, k = 1) {
    const rgb = this.colour(hex, k);
    for (const v of [a, b, c, c, d, a])
      this.triangles.push(...this.point(v), ...rgb);
  }
  line(a: Vec, b: Vec, hex: number) {
    const rgb = this.colour(hex);
    this.lines.push(...this.point(a), ...rgb, ...this.point(b), ...rgb);
  }
  lamp(x: number, y: number, z: number, hex = 0xffb457, size = 0.45) {
    this.lamps.push(...this.point([x, y, z]), ...this.colour(hex), size);
  }
  // A tapered prism, with independently shaded sides.
  block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    col: number,
    top = 1,
  ) {
    const corners = (height: number, k: number): Vec[] =>
      [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([i, j]) => [x + i * w * k * 0.5, height, z + j * d * k * 0.5]);
    const a = corners(y, 1),
      b = corners(y + h, top);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.face(a[i], a[j], b[j], b[i], col, [1, 0.54, 0.48, 0.7][i]);
    }
    this.face(b[0], b[1], b[2], b[3], col, 1.25);
    this.face(a[0], a[1], a[2], a[3], col, 0.32);
  }
  panel(x: number, y: number, z: number, w: number, h: number, col: number) {
    this.face(
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
      col,
    );
  }
  beam(a: Vec, b: Vec, w: number, col: number) {
    const [x, y, z] = a,
      [u, v, t] = b;
    const k = (w * 0.5) / (Math.hypot(u - x, v - y) || 1),
      dx = (y - v) * k,
      dy = (u - x) * k;
    this.face(
      [x + dx, y + dy, z],
      [x - dx, y - dy, z],
      [u - dx, v - dy, t],
      [u + dx, v + dy, t],
      col,
    );
  }
  ring(
    x: number,
    y: number,
    z: number,
    r: number,
    width: number,
    col: number,
    n = 112,
  ) {
    const at = (i: number): Vec => [
      x + r * Math.cos((i * 2 * Math.PI) / n),
      y + r * Math.sin((i * 2 * Math.PI) / n),
      z,
    ];
    for (let i = 0; i < n; i++) this.beam(at(i), at(i + 1), width, col);
  }
}
