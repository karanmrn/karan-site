// One unit of distance is the journey between two stops. The camera and the
// interior objects sample the same position, including when scrolling backwards.
export function smooth(a: number, b: number, v: number) {
  const u = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
// Blend each native scroll delta over a finite window. Small trackpad and
// touch samples finish quickly. A wheel notch gets a longer, softer landing.
// The last sample always reaches the exact anchor, with no spring tail.
export function routeMotion() {
  const pending: { delta: number; start: number; duration: number }[] = [];
  let previous = 0,
    goal = -1,
    lastInput = -Infinity;
  return (
    position: number,
    target: number,
    now: number,
    snap: boolean,
    touch: boolean,
  ) => {
    // Bound a single frame's advance if shader compilation interrupted input.
    // Continuous gestures still follow the live destination.
    const missed = Math.max(0, now - previous - 20);
    previous = now;
    if (snap || position === target) {
      pending.length = 0;
      goal = target;
      lastInput = -Infinity;
      return target;
    }
    if (
      missed &&
      goal === target &&
      pending.length === 1 &&
      pending[0].duration >= 100
    )
      pending[0].start += missed;
    if (goal !== target) {
      // Discard the unfinished part of a gesture on direction changes.
      if ((target - goal) * (goal - position) < 0) {
        pending.length = 0;
        goal = position;
      }
      const delta = target - goal;
      const size = Math.abs(delta);
      const stream = now - lastInput < 48;
      const duration =
        size > 0.35 ? 125 : touch || size < 0.032 ? 36 : stream ? 50 : 108;
      pending.push({ delta, start: now - 10, duration });
      lastInput = now;
      goal = target;
    }
    let left = 0,
      keep = 0;
    for (const sample of pending) {
      const elapsed = now - sample.start;
      if (elapsed >= sample.duration) continue;
      left += sample.delta * (1 - smooth(0, sample.duration, elapsed));
      pending[keep++] = sample;
    }
    pending.length = keep;
    return target - left;
  };
}

// Reserve space for the project lists in front of the Eye and Big Ben.
export function workView(progress: number) {
  return (
    smooth(2.72, 2.94, progress) * (1 - smooth(3.09, 3.29, progress)) +
    smooth(3.73, 3.93, progress) * (1 - smooth(4.12, 4.33, progress))
  );
}
export function flight(position: number) {
  const p = Math.min(4, Math.max(0, position));
  const segment = Math.floor(p);
  const t = p - segment;
  const move = smooth(segment === 0 ? 0.045 : 0.23, 0.69, t);
  const stop = segment + Number(move > 0.5);
  const travel = Math.sin(move * Math.PI);
  const exit = segment === 0 ? 0 : 1 - smooth(0.12, 0.28, t);
  const approach = smooth(0.675, 0.917, t);
  const enter = Math.max(exit, approach) * (1 - smooth(4.13, 4.35, position));
  const intro = smooth(0, 0.28, p) * (1 - smooth(4.22, 4.35, position));
  return { scene: segment + move, stop, travel, enter, intro, position };
}

export function bindVoyage(root: HTMLElement) {
  const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-scene]"));
  const rooms = panels.map((el) => el.querySelector<HTMLElement>(".walkspace"));
  const stops = Array.from(
    root.querySelectorAll<HTMLAnchorElement>(".river-line a"),
  );
  const heading = root.querySelector<HTMLElement>(".passing")!;
  const river = document.querySelector<HTMLElement>(".river")!;
  const hint = root.querySelector<HTMLElement>(".trace-start")!;
  const position = root.querySelector<SVGPathElement>(".traced")!;
  const map = root.querySelector<HTMLElement>(".line-map")!;
  const lastEntry = rooms.map(() => -1);
  let previous = -1;
  return (route: ReturnType<typeof flight>, paused: boolean, now: number) => {
    let covered = false;
    const { position: progress, stop, travel, enter, intro } = route;
    const atRest = paused ? Math.round(Math.min(progress, 4)) : stop;
    if (atRest !== previous) {
      previous = atRest;
      stops.forEach((link, i) => {
        if (i === atRest) link.setAttribute("aria-current", "step");
        else link.removeAttribute("aria-current");
      });
      heading.textContent = [
        "Tower Bridge",
        "Pubmaxxing",
        "The Shard",
        "London Eye",
        "Westminster",
      ][atRest];
    }
    position.style.strokeDashoffset = String(1 - Math.min(1, progress / 4));
    heading.style.opacity = String(
      paused
        ? 0
        : Math.max(0, 1 - travel * 3) *
            smooth(0.36, 0.64, progress % 1) *
            (1 - smooth(0.695, 0.77, progress % 1)),
    );
    const reading = workView(progress);
    river.style.setProperty(
      "--reading",
      String(paused ? Number(atRest >= 3) : reading),
    );
    river.style.setProperty(
      "--arrival",
      String(
        (paused ? Number(atRest !== 0) * 0.82 : enter) * (1 - reading * 0.94),
      ),
    );
    river.style.setProperty("--travel-fade", String(paused ? 0 : intro));
    hint.style.visibility = progress > 0.23 ? "hidden" : "visible";
    hint.style.opacity = String(paused ? Number(atRest === 0) : 1 - intro);
    const leaving = smooth(4.12, 4.32, progress);
    map.style.opacity = String(1 - leaving);
    if (map.inert !== (leaving === 1)) map.inert = leaving === 1;
    river.style.setProperty(
      "--shore",
      String(paused ? Number(progress >= 4.35) : smooth(4.32, 4.68, progress)),
    );
    panels.forEach((panel, i) => {
      const d = progress - i;
      const room = rooms[i];
      if (room) {
        const value = paused
          ? Number(atRest === i)
          : smooth(-0.255, -0.015, d) * (1 - smooth(0.03, 0.25, d));
        // Once a painted room is fully opaque, stop drawing the hidden city.
        if (value >= 0.4 && room.dataset.painted === "true") covered = true;
        if (lastEntry[i] === value) return;
        lastEntry[i] = value;
        if (panel.inert !== value < 0.88) panel.inert = value < 0.88;
        panel.style.visibility = value === 0 ? "hidden" : "visible";
        panel.style.opacity = String(smooth(0.02, 0.4, value));
        room.dataset.entry = String(value);
        room.style.setProperty("--inside", String(smooth(0.71, 0.99, value)));
        room.dispatchEvent(new CustomEvent("crossing", { detail: now }));
        return;
      }
      const amount = paused
        ? Number(i === atRest && progress < 4.35)
        : i === 0
          ? 1 - smooth(0.028, 0.245, progress)
          : smooth(-0.23, -0.052, d) * (1 - smooth(0.115, 0.246, d));
      const hidden = amount < 0.002;
      if (lastEntry[i] === amount) return;
      lastEntry[i] = amount;
      if (hidden && panel.style.visibility === "hidden") return;
      if (panel.inert !== amount < 0.37) panel.inert = amount < 0.37;
      panel.style.visibility = hidden ? "hidden" : "visible";
      panel.style.opacity = String(amount);
      const z = 1 - amount;
      const direct = d < 0 ? -1 : 1;
      panel.style.transform = paused
        ? "none"
        : "translate3d(" +
          -z * direct * (i === 0 ? 22 : 8) +
          "%,0," +
          z * direct * 410 +
          "px) rotateY(" +
          z * direct * (i === 1 ? 28 : -12) +
          "deg)";
    });
    return covered;
  };
}
