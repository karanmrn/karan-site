import * as T from "three";
import { random } from "../london/geometry";

export type Room = "pub" | "os" | "after-hours";
type Bounds = { box: T.Box3; inverse: T.Matrix4 };
export type Hit = Bounds & { label: string; action: string };
type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
type Swatch = number | T.Material;
const half = Math.PI / 2;
export const brass = 0xcc8b44,
  dark = 0x121420,
  oak = 0x74351f;
// Only deterministic, locally drawn room artwork is cached. Keep the canvas pixels
// across room visits, but release each renderer’s textures on unmount.
// Room builds always paint in the same order. A refresh clears this cache.
const paintings = new Map<
  string,
  { canvas: HTMLCanvasElement; seed: number }
>();
const maxPixels = 8 * 1024 * 1024; // 32 MiB of RGBA pixels
let pixels = 0;
export class SetDesign {
  scene = new T.Scene();
  climate = { value: new T.Vector4() };
  lightTime = { value: new T.Vector4() };
  write?: (text: string) => void;
  hits: Hit[] = [];
  blocks: Bounds[] = [];
  animate: ((time: number, entry: number) => void)[] = [];
  rand = random(44);
  parent: T.Object3D = this.scene;
  plain = new T.MeshStandardMaterial({ roughness: 0.73 });
  gloss = new T.MeshStandardMaterial({ roughness: 0.33, metalness: 0.37 });
  light = new T.MeshBasicMaterial();
  cube = new T.BoxGeometry();
  round = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  orb = new T.SphereGeometry(0.5, 22, 12);
  slab = new T.PlaneGeometry();
  parts = new Map<
    T.Material,
    Map<T.BufferGeometry, { matrix: T.Matrix4; color: T.Color }[]>
  >();
  dust: T.Texture[] = [];
  private blend = new T.Matrix4();
  constructor(public room: Room) {}
  art(draw: Paint, w = 768, h = 512) {
    const index = this.dust.length;
    const source = index < 2 ? "wood-and-haze" : this.room;
    const key = [source, index, w, h, this.rand.state()].join("/");
    const hit = paintings.get(key);
    const canvas = hit?.canvas ?? document.createElement("canvas");
    if (hit) {
      // Background art consumes the seeded random stream. Resume at exactly
      // the same point so the rest of the furniture does not change.
      this.rand = random(hit.seed);
      paintings.delete(key);
      paintings.set(key, hit);
    } else {
      canvas.width = w;
      canvas.height = h;
      draw(canvas.getContext("2d")!, w, h);
      if (w * h <= maxPixels) {
        while (pixels + w * h > maxPixels) {
          const [oldest, old] = paintings.entries().next().value!;
          pixels -= old.canvas.width * old.canvas.height;
          paintings.delete(oldest);
        }
        paintings.set(key, { canvas, seed: this.rand.state() });
        pixels += w * h;
      }
    }
    const tex = new T.CanvasTexture(canvas);
    tex.anisotropy = 4;
    tex.colorSpace = T.SRGBColorSpace;
    this.dust.push(tex);
    return tex;
  }
  timber = this.art(
    (c, w, h) => {
      c.fillStyle = "#ecdec7";
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1700; i++) {
        const x = this.rand() * w,
          y = this.rand() * h;
        c.strokeStyle = "rgba(41,19,12," + this.rand() * 0.23 + ")";
        c.lineWidth = 0.5 + this.rand() * 2;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(
          x + 50,
          y + this.rand() * 4,
          x + this.rand() * 400,
          y,
        );
        c.stroke();
      }
    },
    512,
    256,
  );
  wood = new T.MeshStandardMaterial({ map: this.timber, roughness: 0.62 });
  make(
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: Swatch,
    material: T.Material = this.plain,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    if (typeof color !== "number") material = color;
    const colorValue = typeof color === "number" ? color : 0xffffff;
    const m = this.blend.compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      new T.Vector3(w, h, d),
    );
    this.parent.updateWorldMatrix(true, false);
    if (!this.parts.has(material)) this.parts.set(material, new Map());
    const batch = this.parts.get(material)!;
    if (!batch.has(g)) batch.set(g, []);
    batch.get(g)!.push({
      matrix: new T.Matrix4().multiplyMatrices(this.parent.matrixWorld, m),
      color: new T.Color(colorValue),
    });
  }
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: Swatch,
    mat: T.Material = this.plain,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    this.make(this.cube, x, y, z, w, h, d, c, mat, rx, ry, rz);
  }
  cylinder(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: number,
    mat: T.Material = this.plain,
    rx = 0,
    rz = 0,
  ) {
    this.make(this.round, x, y, z, 2 * r, h, 2 * r, c, mat, rx, 0, rz);
  }
  ball(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    mat: T.Material = this.plain,
    rz = 0,
  ) {
    this.make(this.orb, x, y, z, w, h, d, c, mat, 0, 0, rz);
  }
  ring(
    x: number,
    y: number,
    z: number,
    r: number,
    t: number,
    c: number,
    mat: T.Material = this.gloss,
    rx = 0,
    ry = 0,
  ) {
    this.make(
      new T.TorusGeometry(r, t, 8, 56),
      x,
      y,
      z,
      1,
      1,
      1,
      c,
      mat,
      rx,
      ry,
    );
  }
  at(x: number, y: number, z: number, yaw: number, fn: () => void) {
    const last = this.parent,
      g = new T.Group();
    last.add(g);
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    this.parent = g;
    fn();
    this.parent = last;
  }
  wall(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    draw: Paint,
    rx = 0,
    lit = true,
  ) {
    const tex = this.art(
      draw,
      960,
      Math.max(90, Math.round(Math.min(1100, (960 * h) / w))),
    );
    const mat = lit
      ? new T.MeshBasicMaterial({ map: tex })
      : new T.MeshStandardMaterial({ map: tex, roughness: 0.78 });
    this.make(this.slab, x, y, z, w, h, 1, mat, mat, rx);
  }
  sign(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    title: string,
    bg = "#151922",
    ink = "#ffde92",
    face = "bold Georgia",
    rx = 0,
  ) {
    this.wall(
      x,
      y,
      z,
      w,
      h,
      (c, W, H) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);
        c.strokeStyle = ink;
        c.lineWidth = Math.min(H * 0.018, 4);
        c.strokeRect(10, 10, W - 20, H - 20);
        c.fillStyle = ink;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = face.replace(" ", " " + Math.round(H * 0.6) + "px ");
        c.fillText(title, W * 0.5, H * 0.52, W * 0.91);
      },
      rx,
    );
  }
  bounds(x: number, z: number, w: number, d: number, y = 1, h = 2) {
    this.parent.updateWorldMatrix(true, false);
    // Keep bounds in local space so the slanted car and monitors do not
    // claim the empty triangles beside them.
    return {
      box: new T.Box3().setFromCenterAndSize(
        new T.Vector3(x, y, z),
        new T.Vector3(w, h, d),
      ),
      inverse: this.parent.matrixWorld.clone().invert(),
    };
  }
  block(x: number, z: number, w: number, d: number) {
    const bounds = this.bounds(x, z, w, d);
    bounds.box.expandByScalar(0.265);
    this.blocks.push(bounds);
  }
  hit(
    label: string,
    action: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d = 0.22,
  ) {
    this.hits.push({ label, action, ...this.bounds(x, z, w, d, y, h) });
  }
  point(
    x: number,
    y: number,
    z: number,
    c: number,
    power: number,
    distance: number,
  ) {
    const l = new T.PointLight(c, power, distance, 1.65);
    l.position.set(x, y, z);
    this.parent.add(l);
  }
  haze = this.art(
    (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.22, "#ffffff96");
      g.addColorStop(0.6, "#ffffff28");
      g.addColorStop(1, "#ffffff00");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    },
    128,
    128,
  );
  halo(x: number, y: number, z: number, color: number, w: number, a = 0.42) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: this.haze,
        opacity: a,
        blending: T.AdditiveBlending,
        color,
        transparent: true,
        depthWrite: false,
      }),
    );
    s.position.set(x, y, z);
    s.scale.set(w, w, 1);
    this.parent.add(s);
  }
  shadowMat = new T.MeshBasicMaterial({
    map: this.haze,
    color: 0x05020a,
    transparent: true,
    opacity: 0.98,
    depthWrite: false,
  });
  shadow(x: number, z: number, w: number, d: number, y = 0.012) {
    this.make(
      this.slab,
      x,
      y,
      z,
      w,
      d,
      1,
      this.shadowMat,
      this.shadowMat,
      -half,
    );
  }
  bake() {
    for (const [mat, types] of this.parts)
      for (const [geo, items] of types) {
        const mesh = new T.InstancedMesh(geo, mat, items.length);
        items.forEach(({ matrix, color }, i) => {
          mesh.setMatrixAt(i, matrix);
          mesh.setColorAt(i, color);
        });
        mesh.castShadow =
          mat === this.plain || mat === this.gloss || mat === this.wood;
        mesh.receiveShadow = true;
        this.scene.add(mesh);
      }
    this.parts.clear();
  }
  dispose() {
    const dispose = new Set<{ dispose: () => void }>(this.dust);
    this.scene.traverse((obj) => {
      if (obj instanceof T.Mesh || obj instanceof T.Sprite) {
        dispose.add(obj.geometry);
        dispose.add(obj.material);
      }
      if (obj instanceof T.InstancedMesh) dispose.add(obj);
      if (obj instanceof T.Light) dispose.add(obj);
    });
    dispose.forEach((d) => d.dispose());
    this.scene.clear();
  }
}
