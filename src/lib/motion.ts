type View = "river" | "pub" | "os" | "after-hours" | "seasons";
type Stats = { frames: number; slow: number; stalls: number };
const samples = new Map<View, Stats>();
let sampled = false;
// Collect only animation intervals. No extra animation loop, page URLs,
// identifiers, user input, event timestamps or persistent browser storage.
export function monitorMotion() {
  if (
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl ||
    Math.random() >= 0.1
  )
    return;
  sampled = true;
  function flush() {
    if (!document.hidden || !samples.size) return;
    const data = JSON.stringify(Object.fromEntries(samples));
    samples.clear();
    void fetch("/api/motion", {
      method: "POST",
      body: data,
      keepalive: true,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).catch(() => {});
  }
  document.addEventListener("visibilitychange", flush);
  return () => {
    sampled = false;
    document.removeEventListener("visibilitychange", flush);
  };
}

export function compactDevice() {
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return (
    device.connection?.saveData === true ||
    (device.deviceMemory ?? 8) <= 4 ||
    (device.hardwareConcurrency || 8) <= 4
  );
}

export function frameBudget(view: View) {
  let count = 0,
    late = 0,
    previous = 0,
    drops = 0;
  return (now: number, active = true) => {
    const gap = previous ? now - previous : 0;
    previous = active ? now : 0;
    if (!active || gap <= 0 || gap > 250) return false;
    if (sampled) {
      let stats = samples.get(view);
      if (!stats) {
        stats = { frames: 0, slow: 0, stalls: 0 };
        samples.set(view, stats);
      }
      stats.frames++;
      if (gap > 25) stats.slow++;
      if (gap > 50) stats.stalls++;
    }
    // Require sustained pressure. Isolated tab wakes, the deliberate 30 Hz
    // idle cadence and shader warm-up must not resize the drawing buffer.
    if (view === "seasons" || drops >= 2) return false;
    if (gap > 28) late++;
    if (++count < 36) return false;
    const lower = late >= 21;
    if (lower) drops++;
    count = late = 0;
    return lower;
  };
}
