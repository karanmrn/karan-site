import { compactDevice, frameBudget } from "../motion";
import * as T from "three";
import { SetDesign, type Room, type Hit } from "./kit";
import { pub } from "./pub";
import { studio } from "./studio";
import { garage } from "./garage";
import { shell } from "./shell";
import type { Interior } from "./interior";
import { smooth } from "../london/voyage";

const clamp = T.MathUtils.clamp;
type Point = { x: number; z: number };
function floorPlan(set: SetDesign) {
  const local = new T.Vector3();
  const open = (x: number, z: number) =>
    Math.abs(x) < 5.66 &&
    Math.abs(z) < 4.62 &&
    !set.blocks.some(({ box, inverse }) =>
      box.containsPoint(local.set(x, 1, z).applyMatrix4(inverse)),
    );
  // A 20 cm grid routes a walk around tables and other fixed furniture.
  function route(from: Point, to: Point) {
    const nodes = [{ x: from.x, z: from.z, prev: -1 }];
    const seen = new Set<number>();
    let closest = 0,
      best = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i],
        dist = Math.hypot(a.x - to.x, a.z - to.z);
      if (dist < best) {
        closest = i;
        best = dist;
      }
      if (best < 0.15) break;
      for (const [dx, dz] of [
        [0.2, 0],
        [-0.2, 0],
        [0, 0.2],
        [0, -0.2],
        [0.2, 0.2],
        [0.2, -0.2],
        [-0.2, 0.2],
        [-0.2, -0.2],
      ]) {
        const x = a.x + dx,
          z = a.z + dz,
          key = Math.round(x * 5) * 100 + Math.round(z * 5);
        if (seen.has(key) || !open(x, z) || !open(a.x, z) || !open(x, a.z))
          continue;
        seen.add(key);
        nodes.push({ x, z, prev: i });
      }
    }
    const path: Point[] = [];
    while (closest > 0) {
      path.unshift(nodes[closest]);
      closest = nodes[closest].prev;
    }
    return path;
  }
  return { open, route };
}

export function buildRoom(
  canvas: HTMLCanvasElement,
  room: Room,
  tour: boolean,
  tip: HTMLElement,
  onAction: (id: string) => void,
  fail: () => void,
  listen: (
    room: Room,
    entry: number,
    x: number,
    z: number,
    yaw: number,
  ) => void,
) {
  const set = new SetDesign(room);
  const budget = frameBudget(room);
  const compact = compactDevice();
  let resolution = compact ? 0.78 : 1;
  const engine = new T.WebGLRenderer({
    canvas,
    antialias: !compact,
    alpha: false,
    powerPreference: "high-performance",
  });
  engine.shadowMap.enabled = true;
  engine.shadowMap.type = T.PCFSoftShadowMap;
  engine.shadowMap.autoUpdate = false;
  engine.shadowMap.needsUpdate = true;
  const fill = shell(set),
    night = fill.intensity;
  if (room === "pub") pub(set);
  else if (room === "os") studio(set);
  else garage(set);
  set.bake();
  const plan = floorPlan(set);
  const camera = new T.PerspectiveCamera(60, 1, 0.034, 52);
  camera.rotation.order = "YXZ";
  const ray = new T.Raycaster();
  const pointer = new T.Vector2();
  const floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const clock = performance.now();
  let sleeping: number | undefined,
    sun = 0,
    wet = false,
    race = false;
  let last = 0,
    time = 0,
    frame = 0,
    entry = 0,
    active = false,
    paused = false,
    wire = false,
    visible = false;
  let yaw = 0,
    pitch = 0,
    targetYaw = 0,
    targetPitch = 0,
    stride = 0;
  const startZ = () =>
    room !== "pub" && canvas.clientWidth < canvas.clientHeight ? 4.42 : 3.42;
  const walker = { x: 0, z: startZ() };
  let path: Point[] = [];
  let drag: {
    x: number;
    y: number;
    a: number;
    b: number;
    time: number;
    touch: boolean;
  } | null = null;
  const keys = new Set<string>();
  const control = new AbortController();
  const signal = control.signal;
  function ready() {
    return (
      !canvas.inert &&
      !document.hidden &&
      active &&
      !document.querySelector("dialog[open]")
    );
  }
  function angles() {
    const aspect = camera.aspect;
    camera.fov = clamp(
      60 / Math.sqrt(aspect / 1.38),
      54,
      room === "after-hours" ? 101 : 91,
    );
    camera.updateProjectionMatrix();
  }
  let width = 0,
    height = 0,
    ratio = 0;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const scale =
      resolution *
      Math.min(devicePixelRatio, 1.65, Math.sqrt(2150000 / (w * h)));
    if (w === width && h === height && scale === ratio) return;
    width = w;
    height = h;
    ratio = scale;
    engine.setDrawingBufferSize(w, h, scale);
    camera.aspect = w / h;
    angles();
    wake();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  function reset() {
    walker.x = 0;
    walker.z = startZ();
    yaw = targetYaw = pitch = targetPitch = stride = 0;
    path = [];
    keys.clear();
    drag = null;
    tip.hidden = true;
    wake();
  }
  function draw(now: number) {
    frame = 0;
    if (!active || document.hidden) return;
    // A long idle interval advances the light, never the first walking step.
    if (
      budget(
        now,
        !paused &&
          (entry < 1 ||
            !!drag ||
            !!keys.size ||
            !!path.length ||
            room === "after-hours"),
      )
    ) {
      resolution = Math.max(0.6, resolution * 0.83);
      resize();
    }
    const elapsed = Math.max(0, (now - last) / 1000);
    const dt = Math.min(0.052, elapsed);
    clearTimeout(sleeping);
    sleeping = undefined;
    last = now;
    if (!paused) time += Math.min(0.16, elapsed);
    // The river controls the full doorway walk. Direct links start inside,
    // close enough for the screen under the pointer to work on frame one.
    if (!tour)
      entry = paused
        ? 1
        : Math.max(entry, 0.95 + 0.05 * smooth(0, 280, now - clock));
    const live = ready() && entry > 0.94;
    const key = (code: string) => Number(live && keys.has(code));
    const steer = key("ArrowLeft") - key("ArrowRight");
    targetYaw += steer * dt * 1.78;
    const follow = paused ? 1 : 1 - Math.exp(-dt * 23);
    yaw += (targetYaw - yaw) * follow;
    pitch += (targetPitch - pitch) * follow;
    let advance = key("KeyW") + key("ArrowUp") - key("KeyS") - key("ArrowDown");
    if (live && drag?.touch && now - drag.time > 430) advance = 1;
    const side = key("KeyD") - key("KeyA");
    let dx = side * Math.cos(yaw) - advance * Math.sin(yaw),
      dz = -side * Math.sin(yaw) - advance * Math.cos(yaw);
    if (advance || side) path = [];
    const speed = dt * 2.74;
    if (path.length && live) {
      dx = path[0].x - walker.x;
      dz = path[0].z - walker.z;
      if (Math.hypot(dx, dz) < speed + 0.01) path.shift();
    }
    const distance = Math.hypot(dx, dz);
    if (distance > 0.001) {
      const gain = Math.min(speed, distance) / distance;
      if (plan.open(walker.x + dx * gain, walker.z)) walker.x += dx * gain;
      if (plan.open(walker.x, walker.z + dz * gain)) walker.z += dz * gain;
      stride += dt * 10;
    }
    const bob = paused ? 0 : Math.sin(stride) * 0.026;
    const dolly = smooth(0.13, 1, entry);
    const base =
      room === "after-hours" ? -0.184 : room === "os" ? -0.112 : -0.061;

    camera.position.set(
      walker.x * dolly,
      1.63 + bob - (1 - dolly) * 0.16,
      6.86 + (walker.z - 6.86) * dolly,
    );
    camera.rotation.set(pitch + base * dolly, yaw * dolly, 0);
    const light = set.lightTime.value;
    light.x = time;
    light.z =
      room === "after-hours"
        ? Number(race)
        : sun * (0.84 + 0.16 * Math.sin(time * 0.23));
    light.w = 0.53 * Math.sin(time * 0.145);
    listen(room, entry, camera.position.x, camera.position.z, yaw);
    set.animate.forEach((fn) => fn(time, entry));
    engine.render(set.scene, camera);
    // The doorway animation moves the camera independently of the walker.
    if (!visible || live) {
      const position = [walker.x, walker.z, yaw, pitch]
        .map((v) => v.toFixed(2))
        .join(",");
      if (canvas.dataset.position !== position)
        canvas.dataset.position = position;
    }
    if (!visible) {
      visible = true;
      canvas.parentElement!.dataset.painted = "true";
    }
    if (
      (entry < 1 && !tour) ||
      (live &&
        (keys.size ||
          path.length ||
          drag ||
          Math.abs(targetYaw - yaw) > 0.0004 ||
          Math.abs(targetPitch - pitch) > 0.0004 ||
          (!paused && room === "after-hours")))
    )
      wake();
    else if (live && !paused && (wet || sun > 0)) {
      // Idle weather updates yield immediately to walking or a crossing.
      sleeping = window.setTimeout(wake, wet ? 38 : 115);
    }
  }
  function wake() {
    if (active && !frame) frame = requestAnimationFrame(draw);
  }
  const localRay = new T.Ray(),
    crossPoint = new T.Vector3();
  function look(x: number, y: number) {
    const b = canvas.getBoundingClientRect();
    pointer.set(((x - b.x) * 2) / b.width - 1, 1 - ((y - b.y) * 2) / b.height);
    ray.setFromCamera(pointer, camera);
    let range = Infinity,
      hit: Hit | undefined;
    for (const item of set.hits) {
      const cross = localRay
        .copy(ray.ray)
        .applyMatrix4(item.inverse)
        .intersectBox(item.box, crossPoint);
      if (cross) {
        const d = localRay.origin.distanceTo(cross);
        if (d < range) {
          range = d;
          hit = item;
        }
      }
    }
    const point = ray.ray.intersectPlane(floor, new T.Vector3());
    return { hit, point };
  }
  function choose(x: number, y: number) {
    const { hit, point } = look(x, y);
    tip.hidden = true;
    if (hit) {
      onAction(hit.action);
      return;
    }
    if (point) {
      path = plan.route(walker, {
        x: clamp(point.x, -5.6, 5.6),
        z: clamp(point.z, -4.5, 4.5),
      });
      if (paused && path.length) {
        Object.assign(walker, path[path.length - 1]);
        path = [];
      }
      wake();
    }
  }
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0 || entry < 0.86) return;
      canvas.focus({ preventScroll: true });
      canvas.setPointerCapture(e.pointerId);
      drag = {
        x: e.clientX,
        y: e.clientY,
        a: targetYaw,
        b: targetPitch,
        time: performance.now(),
        touch: e.pointerType === "touch" && !tour,
      };
      path = [];
      tip.hidden = true;
      wake();
    },
    { signal },
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!e.isPrimary) return;
      if (drag) {
        targetYaw =
          drag.a +
          (e.clientX - drag.x) * Math.min(0.009, 3.53 / canvas.clientWidth);
        targetPitch = clamp(
          drag.b + (e.clientY - drag.y) * 0.0035,
          -0.94,
          0.89,
        );
        wake();
      } else if (e.pointerType === "mouse") {
        const { hit } = look(e.clientX, e.clientY);
        canvas.style.cursor = hit ? "pointer" : "grab";
        tip.hidden = !hit;
        if (hit) {
          tip.textContent = hit.label + " ↗";
          tip.style.left =
            clamp(e.clientX, 105, canvas.clientWidth - 105) + "px";
          tip.style.top = Math.max(74, e.clientY - 46) + "px";
        }
      }
    },
    { signal },
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (!drag || !e.isPrimary) return;
      const click =
        Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7 &&
        (!drag.touch || performance.now() - drag.time < 430);
      drag = null;
      if (click) choose(e.clientX, e.clientY);
    },
    { signal },
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      drag = null;
    },
    { signal },
  );
  canvas.addEventListener(
    "pointerleave",
    () => {
      tip.hidden = true;
    },
    { signal },
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        !ready() ||
        entry < 0.9 ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        (e.target as HTMLElement).closest(
          "input,textarea,select,[contenteditable]",
        )
      )
        return;
      if (e.code === "KeyR") {
        reset();
        return;
      }
      if (e.code === "KeyE") {
        choose(innerWidth / 2, innerHeight / 2);
        return;
      }
      if (
        ![
          "KeyW",
          "KeyS",
          "KeyA",
          "KeyD",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
        ].includes(e.code)
      )
        return;
      if (
        tour &&
        e.code.startsWith("Arrow") &&
        document.activeElement !== canvas
      )
        return;
      e.preventDefault();
      keys.add(e.code);
      wake();
    },
    { signal },
  );
  window.addEventListener("keyup", (e) => keys.delete(e.code), { signal });
  window.addEventListener(
    "blur",
    () => {
      keys.clear();
      drag = null;
    },
    { signal },
  );
  document.addEventListener("visibilitychange", wake, { signal });
  document.addEventListener("close", wake, { signal, capture: true });
  canvas.addEventListener("webglcontextlost", fail, { signal });
  resize();
  // Compilation alone does not upload textures or fill the shadow map.
  // Do that once behind closed doors, never on top of an active scene.
  if (tour) {
    camera.position.set(0, 1.63, walker.z);
    void engine
      .compileAsync(set.scene, camera)
      .then(() => {
        if (signal.aborted || active || visible || document.hidden) return;
        engine.render(set.scene, camera);
      })
      .catch(() => {
        /* The visible draw can still compile on demand. */
      });
  }
  return {
    reset,
    update(
      amount: number,
      freeze: boolean,
      xray: boolean,
      interior: Interior,
      now?: number,
    ) {
      const { day, air, news } = interior;
      wet = air.rain > 0.01 || air.snow > 0.01;
      race = room === "after-hours" && !!news;
      sun =
        day && room !== "after-hours"
          ? (1 - air.cloud * 0.84) * (1 - air.fog)
          : 0;
      set.write?.(news);
      set.climate.value.set(air.cloud, air.rain, air.fog, air.snow);
      set.lightTime.value.y = Number(day && room !== "after-hours");
      fill.intensity = night * (day ? 1.38 + 0.24 * sun : 1);
      if (active && amount <= 0) listen(room, 0, 0, 3, 0);
      if (amount <= 0 && active) reset();
      active = amount > 0;
      paused = freeze;
      if (wire !== xray) {
        wire = xray;
        set.plain.wireframe = xray;
        set.gloss.wireframe = xray;
        set.wood.wireframe = xray;
      }
      if (tour) entry = amount;
      if (tour && active && now !== undefined) {
        // Door and river frames share a timestamp. Scheduling a second RAF
        // here left the doorway a full frame behind the opacity transition.
        if (frame) cancelAnimationFrame(frame);
        draw(now);
      } else wake();
    },
    dispose() {
      clearTimeout(sleeping);
      control.abort();
      ro.disconnect();
      cancelAnimationFrame(frame);
      set.dispose();
      engine.dispose();
    },
  };
}
