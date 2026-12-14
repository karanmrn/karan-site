import { frameBudget } from "@/lib/motion";
// One continuous position for all eight covers. The hidden record wraps behind
// the stack, so fast reversals never send it flying across the front.
export function turntable(
  root: HTMLDivElement,
  initial: number,
  paused: boolean,
  select: (index: number) => void,
) {
  const budget = frameBudget("seasons");
  const covers = Array.from(
    root.querySelectorAll<HTMLButtonElement>(".sleeve"),
  );
  const count = covers.length;
  const mod = (x: number) => ((x % count) + count) % count;
  const shortest = (x: number) => mod(x + count / 2) - count / 2;
  let position = initial,
    current = initial,
    frame = 0,
    timer = 0;
  let drag:
    | { id: number; start: number; origin: number; hit: number; width: number }
    | undefined;
  let wheelTarget: number | null = null;
  let velocity = 0;
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const listeners = new AbortController();
  const { signal } = listeners;

  function paint(value: number) {
    position = value;
    covers.forEach((card, i) => {
      const x = shortest(i - value),
        depth = Math.abs(x);
      if (depth >= 3) {
        if (!card.hidden) card.hidden = true;
        return;
      }
      if (card.hidden) card.hidden = false;
      // Fan the two nearest sleeves apart before their stacking order flips.
      // Pull the disc inside its jacket before it can cross the other cover.
      const centre = 1 - smooth(clamp(depth));
      const fan =
        depth < 1 ? Math.sign(x) * Math.sin(Math.PI * depth) ** 1.25 : 0;
      card.style.setProperty("--fan", String(fan));
      card.style.setProperty("--disc", String(1 - smooth(clamp(depth / 0.48))));
      card.style.setProperty("--off", String(x));
      card.style.setProperty("--depth", String(depth));
      card.style.setProperty("--centre", String(centre));
      card.style.zIndex = String(Math.round(4 - depth));
      card.style.opacity = String(smooth(clamp(3 - depth)));
    });
  }
  function cancel() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    wheelTarget = null;
  }
  function move(index: number, instant = false) {
    cancel();
    drag = undefined;
    current = mod(index);
    const start = position,
      distance = shortest(current - start),
      span = Math.abs(distance);
    if (paused || instant || span < 0.001) {
      velocity = 0;
      paint(current);
      return;
    }
    // A Hermite segment carries momentum through repeated presses without
    // overshooting the next stop. Use the first presentation as the clock.
    const duration =
      170 + 180 * Math.min(span, 1) + 105 * Math.max(0, span - 1);
    const tangent =
      Math.sign(distance) *
      Math.min(
        1.8 * span,
        Math.max(0, Math.sign(distance) * velocity * duration),
      );
    let previous: number | undefined,
      elapsed = 0;
    function tick(now: number) {
      budget(now, previous !== undefined);
      elapsed += previous === undefined ? 8 : Math.min(25, now - previous);
      previous = now;
      const t = clamp(elapsed / duration);
      if (t === 1) {
        frame = velocity = 0;
        paint(current);
        return;
      }
      velocity =
        (distance * 6 * t * (1 - t) + tangent * (1 - t) * (1 - 3 * t)) /
        duration;
      paint(start + distance * smooth(t) + tangent * t * (1 - t) ** 2);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function commit(index: number) {
    move(index);
    select(current);
  }
  root.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      cancel();
      velocity = 0;
      const hit = (e.target as Element).closest<HTMLButtonElement>(".sleeve");
      drag = {
        id: e.pointerId,
        start: e.clientX,
        origin: position,
        hit: hit ? Number(hit.dataset.index) : current,
        width: Math.max(100, covers[current].offsetWidth * 0.72),
      };
      root.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  root.addEventListener(
    "pointermove",
    (e) => {
      if (!drag || drag.id !== e.pointerId || paused) return;
      paint(drag.origin + (drag.start - e.clientX) / drag.width);
    },
    { signal },
  );
  root.addEventListener(
    "pointerup",
    (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = drag.start - e.clientX;
      const nearest = Math.round(drag.origin + dx / drag.width);
      if (Math.abs(dx) > 32) {
        const base = Math.round(drag.origin);
        commit(base === nearest ? base + Math.sign(dx) : nearest);
      } else if (Math.abs(dx) < 7) commit(drag.hit);
      else move(current);
    },
    { signal },
  );
  root.addEventListener(
    "lostpointercapture",
    (e) => {
      if (drag?.id === e.pointerId) move(current);
    },
    { signal },
  );
  // A vertical mouse wheel on the artwork runs through the collection once.
  // The page keeps scroll outside it and at either end. Never capture zoom.
  root.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || drag || !e.cancelable) return;
      const vertical = Math.abs(e.deltaY) > Math.abs(e.deltaX);
      const input = vertical ? e.deltaY : e.deltaX;
      if (!input) return;
      if (vertical) {
        if (scrollY > 1 || !(e.target as Element).closest(".sleeve")) return;
        if (
          wheelTarget === null &&
          ((input < 0 && current === 0) || (input > 0 && current === count - 1))
        )
          return;
      }
      e.preventDefault();
      if (wheelTarget === null) {
        cancel();
        wheelTarget = position;
        let last = performance.now();
        function follow(now: number) {
          if (wheelTarget === null) return;
          budget(now);
          const dt = Math.max(1, Math.min(24, now - last));
          last = now;
          const remaining = wheelTarget - position;
          const step =
            Math.sign(remaining) *
            Math.min(
              0.005 * dt,
              Math.abs(remaining) * (1 - Math.exp(-dt / 42)),
            );
          velocity = step / dt;
          paint(position + step);
          frame = requestAnimationFrame(follow);
        }
        if (!paused) frame = requestAnimationFrame(follow);
      }
      const delta =
        input * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 270 : 1);
      wheelTarget +=
        Math.sign(delta) *
        Math.min(1, Math.abs(delta) / (vertical ? 125 : 245));
      // A fast fling must not queue a full turn or snap backwards on release.
      wheelTarget = Math.max(
        position - 1.25,
        Math.min(position + 1.25, wheelTarget),
      );
      if (vertical) wheelTarget = Math.max(0, Math.min(count - 1, wheelTarget));
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        const value = wheelTarget ?? position;
        const relative = shortest(value - current);
        commit(
          Math.abs(relative) > 0.25 && Math.abs(relative) < 0.5
            ? current + Math.sign(relative)
            : Math.round(value),
        );
      }, 75);
    },
    { passive: false, signal },
  );
  paint(initial);
  return {
    move,
    dispose() {
      cancel();
      listeners.abort();
    },
  };
}
