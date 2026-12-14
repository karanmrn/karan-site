import type { atmosphere } from "./weather";
import { sample } from "./flight";
import { smooth, workView } from "./voyage";
import type { flight } from "./voyage";
import { projectQuay, buildCity, wheel, spacing } from "./city";
import { leaves } from "./bridge";
import { City, random } from "./geometry";
import { worldVertex, worldFragment, screenVertex, finish } from "./shaders";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hour: "2-digit",
  minute: "2-digit",
});
// Build flags, vehicles and their lights once. Each vertex carries its
// object's index so the GPU can move the full mesh without a buffer upload.
function bridgeTraffic() {
  const g = new City();
  const triangles: number[] = [],
    lamps: number[] = [];
  function tag(id: number) {
    while (triangles.length < g.triangles.length / 6) triangles.push(id);
    while (lamps.length < g.lamps.length / 7) lamps.push(id);
  }
  g.move(0, 0, 0, -0.39);
  for (const x of [-4.32, 4.32]) {
    for (let j = 0; j < 14; j++) {
      g.panel(
        x + j * 0.031,
        10.94,
        0.02,
        0.033,
        0.162,
        j === 4 || j === 5 ? 0xffdcb3 : 0xec6048,
      );
      tag(j + 1);
    }
  }
  for (let i = 0; i < 15; i++) {
    const dir = i % 2 ? 1 : -1;
    const x = 0;
    if (i % 5 === 2) {
      g.block(x, 2.33, 0.32 * dir, 0.59, 0.185, 0.22, 0x10121d);
      g.block(x, 2.51, 0.32 * dir, 0.36, 0.13, 0.22, 0x141a26, 0.8);
      g.panel(x, 2.52, 0.32 * dir + 0.12, 0.28, 0.075, 0xc0d2e7);
      g.lamp(x, 2.66, 0.32 * dir, 0xff9e10, 0.22);
    } else if (i % 5 === 0) {
      g.block(x, 2.33, 0.32 * dir, 0.87, 0.39, 0.24, 0xd8221b);
      for (let j = -2; j <= 2; j++)
        for (const y of [2.4, 2.58])
          g.panel(x + j * 0.154, y, 0.32 * dir + 0.126, 0.125, 0.087, 0xffda9c);
    } else
      g.block(
        x,
        2.33,
        0.32 * dir,
        0.48,
        0.151,
        0.19,
        i % 3 ? 0x252638 : 0xb4392d,
      );
    g.lamp(x + dir * 0.24, 2.38, 0.36 * dir, 0xffdcac, 0.44);
    g.lamp(x - dir * 0.24, 2.38, 0.36 * dir, 0xff3b21, 0.47);
    tag(16 + i);
  }
  return { g, triangles, lamps };
}

function clockHands(h: number, m: number) {
  const g = new City();
  for (let i = 0; i < 4; i++) {
    g.move(4 * spacing, 0, 0, 0.36 + (i * Math.PI) / 2);
    for (const [angle, length] of [
      [(m * Math.PI) / 30, 0.69],
      [((h + m / 60) * Math.PI) / 6, 0.5],
    ]) {
      g.beam(
        [0, 7.37, 1.16],
        [Math.sin(angle) * length, 7.37 + Math.cos(angle) * length, 1.16],
        0.075,
        0x120e20,
      );
    }
  }
  return g.triangles;
}

function riverBus() {
  const g = new City();
  g.move(0, 0, 5, 0.09);
  g.block(0, 0.035, 0, 2.55, 0.18, 0.57, 0x202336);
  g.block(-0.15, 0.215, 0, 1.95, 0.18, 0.43, 0x163452);
  for (let i = -4; i <= 4; i++)
    g.panel(i * 0.2 - 0.15, 0.25, 0.23, 0.16, 0.098, 0xffce81);
  g.lamp(0.86, 0.4, 0.2, 0xffb15a, 0.55);
  g.lamp(-1.04, 0.43, 0.21, 0xff392c, 0.32);
  return g;
}

export function createRenderer(el: HTMLCanvasElement) {
  const gl = el.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const clean: (() => void)[] = [];
  function link(v: string, f: string) {
    const p = gl!.createProgram()!;
    clean.push(() => gl!.deleteProgram(p));
    for (const [type, code] of [
      [gl!.VERTEX_SHADER, v],
      [gl!.FRAGMENT_SHADER, f],
    ] as const) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, code);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS))
        throw Error(gl!.getShaderInfoLog(s) || "Shader error");
      gl!.attachShader(p, s);
      gl!.deleteShader(s);
    }
    gl!.linkProgram(p);
    if (!gl!.getProgramParameter(p, gl!.LINK_STATUS))
      throw Error(gl!.getProgramInfoLog(p) || "Link error");
    return p;
  }
  const world = link(worldVertex, worldFragment),
    screen = link(screenVertex, finish);
  // Vertex layouts are immutable. Bind the cached layout with each draw.
  const makeBatch = (data: number[], points = false, motion?: number[]) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    clean.push(() => gl.deleteVertexArray(vao));
    const buffer = gl.createBuffer();
    clean.push(() => gl.deleteBuffer(buffer));
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const stride = points ? 7 : 6;
    let count = data.length / stride;
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride * 4, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride * 4, 12);
    if (points) {
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
    }
    if (motion) {
      const ids = gl.createBuffer();
      clean.push(() => gl.deleteBuffer(ids));
      gl.bindBuffer(gl.ARRAY_BUFFER, ids);
      gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(motion), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 1, gl.UNSIGNED_BYTE, false, 1, 0);
    }
    gl.bindVertexArray(null);
    return (mode: number, update?: number[]) => {
      gl.bindVertexArray(vao);
      if (update) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(update),
          gl.STATIC_DRAW,
        );
        count = update.length / stride;
      }
      gl.drawArrays(mode, 0, count);
    };
  };
  const g = buildCity(),
    eye = new City();
  wheel(eye);
  const span = new City();
  leaves(span);
  const road = makeBatch(span.triangles),
    rail = makeBatch(span.lamps, true);
  const shapes = makeBatch(g.triangles),
    lines = makeBatch(g.lines),
    lights = makeBatch(g.lamps, true);
  const rim = makeBatch(eye.triangles),
    spokes = makeBatch(eye.lines),
    pods = makeBatch(eye.lamps, true);
  const bridge = bridgeTraffic(),
    boat = riverBus();
  const traffic = makeBatch(bridge.g.triangles, false, bridge.triangles);
  const glints = makeBatch(bridge.g.lamps, true, bridge.lamps);
  const hull = makeBatch(boat.triangles),
    cabin = makeBatch(boat.lamps, true);
  const hands = makeBatch([]);
  const quay = makeBatch([]);
  let nextQuay: number[] | undefined;
  let lastMinute = -1,
    handMinute = -1,
    londonHour = 0,
    londonMinute = 0;

  const texture = (index: number, repeat: boolean) => {
    const t = gl.createTexture();
    clean.push(() => gl.deleteTexture(t));
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const f of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
    for (const f of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, f, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return t;
  };
  texture(1, true);
  const rand = random(512);
  const noise = Uint8Array.from({ length: 256 * 256 }, () => rand() * 255);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.R8,
    256,
    256,
    0,
    gl.RED,
    gl.UNSIGNED_BYTE,
    noise,
  );
  const image = texture(0, false);
  const frame = gl.createFramebuffer(),
    depth = gl.createRenderbuffer();
  clean.push(() => {
    gl.deleteFramebuffer(frame);
    gl.deleteRenderbuffer(depth);
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    image,
    0,
  );
  gl.framebufferRenderbuffer(
    gl.FRAMEBUFFER,
    gl.DEPTH_ATTACHMENT,
    gl.RENDERBUFFER,
    depth,
  );
  gl.useProgram(screen);
  gl.uniform1i(gl.getUniformLocation(screen, "noiseMap"), 1);
  const uniforms = (p: WebGLProgram) =>
    Object.fromEntries(
      [
        "resolution",
        "orbit",
        "view",
        "light",
        "sky",
        "time",
        "turn",
        "lift",
        "illumination",
        "boatX",
        "bridgeOpen",
        "weather",
        "conditions",
        "wind",
        "daylight",
        "xray",
        "level",
        "eye",
        "angles",
        "pilot",
        "rush",
      ].map((key) => [key, gl.getUniformLocation(p, key)]),
    );
  const w = uniforms(world),
    s = uniforms(screen);
  let width = 0,
    height = 0;
  return {
    projects(names: string[]) {
      nextQuay = projectQuay(names);
    },
    render(
      scene: number,
      time: number,
      pan: number,
      tilt: number,
      scroll: number,
      full: number,
      mobile: boolean,
      seed: number,
      effects: number[],
      sky: number,
      wire: boolean,
      floor: number,
      daylight: number,
      air: ReturnType<typeof atmosphere> & { drift: number; flutter: number },
      camera?: ReturnType<typeof flight>,
    ) {
      if (width !== el.width || height !== el.height) {
        width = el.width;
        height = el.height;
        gl.viewport(0, 0, width, height);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          width,
          height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
        gl.renderbufferStorage(
          gl.RENDERBUFFER,
          gl.DEPTH_COMPONENT24,
          width,
          height,
        );
      }
      const aspect = width / height;
      const phase = Math.sin(scene * Math.PI) ** 2;
      const scale =
        (mobile
          ? Math.min(0.025, aspect * 0.054) + full * 0.011
          : Math.min(0.047, aspect * 0.035) + full * 0.006) *
        (1 - 0.19 * phase) *
        (1 + 0.062 * scroll + Math.sin(time * 0.18) * 0.007);
      let horizon =
        (mobile ? 0.159 : 0.254) +
        tilt * 0.026 +
        0.016 * scroll +
        (mobile ? 0.064 : 0.039) * full;
      let centre = (mobile ? 0.52 : 0.743) + (mobile ? -0.02 : -0.243) * full;
      const x =
        scene * spacing + pan * 0.88 + Math.sin(time * 0.15 + seed) * 0.22;
      const orbit = pan * 0.104 + 0.036 * Math.sin(time * 0.14 + seed);
      const pose = camera ? sample(camera.position) : null;
      let horizonWater = horizon;
      let fly = 0;
      if (camera && pose) {
        fly =
          smooth(0, 0.145, camera.position) *
          (1 - smooth(4.17, 4.35, camera.position));
        const ease = (a: number, b: number) => a + (b - a) * fly;
        pose.f = ease(scale * 35, pose.f * (mobile ? 0.732 : 1));
        pose.x += x - scene * spacing - (x - scene * spacing) * fly;
        pose.yaw += (1 - fly) * -orbit + fly * pan * 0.04;
        pose.pitch -= fly * tilt * 0.043;
        const portrait =
          mobile && aspect < 0.85 ? workView(camera.position) : 0;
        // Centre the landmark above the list on narrow screens.
        if (portrait) {
          const wheel = camera.position < 3.5;
          pose.x = ease(
            pose.x,
            pose.x + portrait * ((wheel ? 138 : 184) - pose.x),
          );
          pose.yaw *= 1 - portrait;
          pose.f *= 1 - 0.24 * portrait;
        }
        centre = ease(centre, 0.5);
        horizon = ease(horizon, 0.5 + 0.21 * portrait);
        horizonWater =
          horizon - pose.f * (Math.tan(pose.pitch) + pose.height / 55);
        horizonWater = Math.min(0.91, Math.max(0.04, horizonWater));
      }
      const minute = Math.floor(Date.now() / 60000);
      if (minute !== lastMinute && scene > 3) {
        [londonHour, londonMinute] = clock
          .format(new Date())
          .split(":")
          .map(Number);
        lastMinute = minute;
      }
      const boatX =
        ((time * 0.62 + 14) % 36) - 18 + Math.round(scene) * spacing;

      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(world);

      gl.uniform4f(w.view, x, horizon, scale, centre);
      gl.uniform2f(w.resolution, width, height);
      gl.uniform1f(w.orbit, orbit);
      gl.uniform4f(
        w.eye,
        pose?.x ?? 0,
        pose?.height ?? 0,
        pose?.z ?? 0,
        pose?.f ?? 0,
      );
      gl.uniform3f(w.angles, pose?.yaw ?? 0, pose?.pitch ?? 0, pose?.bank ?? 0);
      gl.uniform4f(w.wind, air.flutter, air.east, air.wind, air.fog);
      gl.uniform1f(w.daylight, daylight);
      gl.uniform1f(w.time, time);
      gl.uniform1f(w.level, floor);
      gl.uniform3f(w.illumination, effects[1], effects[2], effects[4]);
      gl.uniform1i(w.light, 0);
      gl.uniform1f(w.xray, wire ? 1 : 0);
      gl.uniform1f(w.turn, 0);
      shapes(gl.TRIANGLES);
      if (scene > 2 && scene < 4) {
        quay(gl.TRIANGLES, nextQuay);
        nextQuay = undefined;
      }
      lines(gl.LINES);
      if (scene < 1) {
        gl.uniform1f(w.bridgeOpen, effects[0]);
        traffic(gl.TRIANGLES);
      }
      if (scene > 3) {
        hands(
          gl.TRIANGLES,
          handMinute === minute
            ? undefined
            : clockHands(londonHour, londonMinute),
        );
        handMinute = minute;
      }
      gl.uniform1f(w.boatX, boatX);
      hull(gl.TRIANGLES);
      gl.uniform1f(w.boatX, 0);

      gl.uniform1f(w.lift, effects[0] * 1.035);
      road(gl.TRIANGLES);
      gl.uniform1f(w.lift, 0);
      gl.uniform1f(w.turn, time * 0.035 + effects[3] * 1.45);
      rim(gl.TRIANGLES);
      spokes(gl.LINES);
      // In full daylight the windows use their surface colour alone.
      // Skip the additive glow pass and its overlapping point sprites.
      if (daylight < 1) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        gl.uniform1i(w.light, 1);
        pods(gl.POINTS);
        gl.uniform1f(w.turn, 0);
        gl.uniform1f(w.lift, effects[0] * 1.035);
        rail(gl.POINTS);
        gl.uniform1f(w.lift, 0);
        lights(gl.POINTS);
        if (scene < 1) glints(gl.POINTS);
        gl.uniform1f(w.boatX, boatX);
        cabin(gl.POINTS);
        gl.uniform1f(w.boatX, 0);
        gl.disable(gl.BLEND);
        gl.depthMask(true);
      }
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(screen);
      gl.uniform4f(s.view, pose?.x ?? x, horizonWater, scale, centre);
      gl.uniform1f(s.pilot, fly);
      gl.uniform3f(s.angles, pose?.yaw ?? 0, pose?.pitch ?? 0, pose?.bank ?? 0);
      gl.uniform2f(s.resolution, width, height);
      gl.uniform3f(
        s.sky,
        centre +
          (mobile ? 0.008 : 0.002) +
          0.099 * Math.sin(scene * 1.26) -
          (pose?.yaw ?? 0) * 0.28 -
          pan * 0.01,
        (mobile ? 0.43 + fly * 0.32 : 0.763) -
          (pose?.pitch ?? 0) * 0.5 +
          tilt * 0.016 +
          (mobile ? 0.19 : 0.08) * full,
        mobile ? 0.038 : 0.082,
      );
      gl.uniform4f(s.conditions, air.cloud, air.rain, air.fog, air.snow);
      gl.uniform4f(s.wind, air.drift, air.east, air.wind, air.warm);
      gl.uniform1f(s.weather, sky);
      gl.uniform1f(s.xray, wire ? 1 : 0);
      gl.uniform1f(s.rush, camera?.travel ?? 0);
      gl.uniform1f(s.daylight, daylight);
      gl.uniform1f(s.time, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      clean.forEach((fn) => fn());
    },
  };
}
