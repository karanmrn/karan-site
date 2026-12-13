import type { Room } from "../rooms/kit";
type Place = Room | "river";
export function soundscape() {
  const ctx = new AudioContext();
  const master = ctx.createGain(),
    abort = new AbortController();
  master.gain.value = 0;
  master.connect(ctx.destination);
  let place: Place = "river",
    last = -100,
    level = 0,
    wet = 0,
    depth = 0,
    duck = false;
  let x = 0,
    z = 3,
    yaw = 0;
  function target(param: AudioParam, value: number, t = 0.15) {
    param.setTargetAtTime(value, ctx.currentTime, t);
  }
  function channel(hz: number) {
    const filter = ctx.createBiquadFilter(),
      pan = ctx.createStereoPanner(),
      gain = ctx.createGain();
    filter.frequency.value = hz;
    gain.gain.value = 0;
    filter.connect(pan).connect(gain).connect(master);
    return { filter, pan, gain };
  }
  function bed(name: string, hz: number) {
    const bus = channel(hz);
    void fetch("/audio/" + name + ".mp3", { signal: abort.signal })
      .then((r) => r.arrayBuffer())
      .then((bytes) => ctx.decodeAudioData(bytes))
      .then((buffer) => {
        if (abort.signal.aborted) return;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(bus.filter);
        source.start();
      })
      .catch(() => {
        /* Other channels keep playing offline. */
      });
    return bus;
  }
  const water = bed("water", 5300),
    bar = bed("bar", 3200),
    rain = bed("rain", 7500);
  const room = channel(1200);
  // A quiet fifth under the server fans and a warmer chord in the listening room.
  for (const hz of [82.41, 123.47, 164.85, 207.65]) {
    const tone = ctx.createOscillator(),
      vca = ctx.createGain(),
      swell = ctx.createOscillator(),
      gain = ctx.createGain();
    tone.frequency.value = hz;
    vca.gain.value = 0.034;
    gain.gain.value = 0.015;
    swell.frequency.value = hz * 0.00056;
    swell.connect(gain).connect(vca.gain);
    tone.connect(vca).connect(room.filter);
    swell.start();
    tone.start();
  }
  function mix() {
    // Sources stay fixed in the room. Project onto the camera's right axis.
    function source(
      bus: ReturnType<typeof channel>,
      sx: number,
      sz: number,
      gain: number,
    ) {
      const dx = sx - x,
        dz = sz - z,
        d = Math.hypot(dx, dz);
      target(
        bus.pan.pan,
        ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(1, d)) * 0.88,
        0.055,
      );
      target(bus.gain.gain, gain / (1 + d * 0.15));
    }
    const pub = place === "pub" ? depth : 0;
    const inside = place === "river" ? 0 : depth;
    source(water, -3, 6, 0.57 * (1 - 0.91 * inside));
    target(water.filter.frequency, 5200 - 4490 * inside);
    source(bar, -2.2, -1.45, 1.25 * pub);
    target(bar.filter.frequency, 700 + pub * 3400);
    source(rain, 4, -3, 0.84 * wet * (1 - 0.49 * inside));
    target(rain.filter.frequency, 8700 - 4600 * inside);
    source(
      room,
      place === "os" ? 2.2 : -4,
      -1,
      depth * (place === "os" ? 0.34 : place === "after-hours" ? 1 : 0),
    );
  }
  function volume() {
    target(master.gain, level * (duck ? 0.12 : 1), 0.06);
    if (!level || document.hidden) {
      void ctx.suspend();
    } else if (ctx.state !== "running") void ctx.resume().catch(() => {});
    document.documentElement.dataset.sound =
      level && !document.hidden ? place : "off";
  }
  document.addEventListener("visibilitychange", volume, {
    signal: abort.signal,
  });
  mix();
  return {
    setLevel(v: number) {
      level = v;
      volume();
    },
    weather(v: number) {
      wet = v;
      mix();
    },
    duck(v: boolean) {
      if (duck !== v) {
        duck = v;
        volume();
      }
    },
    at(next: Place, amount = 0, px = 0, pz = 3, angle = 0) {
      if (!level) return;
      if (
        next === place &&
        depth === amount &&
        x === px &&
        z === pz &&
        yaw === angle
      )
        return;
      if (
        next === place &&
        amount !== 1 &&
        ctx.currentTime - last < 0.025 &&
        amount > 0
      )
        return;
      last = ctx.currentTime;
      place = next;
      depth = amount;
      x = px;
      z = pz;
      yaw = angle;
      if (
        level &&
        !document.hidden &&
        document.documentElement.dataset.sound !== place
      )
        document.documentElement.dataset.sound = place;
      mix();
    },
    close() {
      abort.abort();
      delete document.documentElement.dataset.sound;
      void ctx.close();
    },
  };
}
