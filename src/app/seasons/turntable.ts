// One continuous position for all eight covers. The hidden record wraps behind
// the stack, so fast reversals never send it flying across the front.
export function turntable(
  root: HTMLDivElement,
  initial: number,
  paused: boolean,
  select: (index: number) => void,
) {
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
  let wheel = false;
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
      const centre = Math.max(0, 1 - depth);
      card.style.setProperty("--off", String(x));
      card.style.setProperty("--depth", String(depth));
      card.style.setProperty("--centre", String(centre));
      card.style.zIndex = String(Math.round(4 - depth));
      card.style.opacity = String(Math.min(1, 3 - depth));
    });
  }
  function cancel() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    wheel = false;
  }
  function move(index: number, instant = false) {
    cancel();
    drag = undefined;
    current = mod(index);
    const start = position,
      distance = shortest(current - start);
    if (paused || instant || Math.abs(distance) < 0.001) {
      paint(current);
      return;
    }
    const time = performance.now();
    const duration = 170 + Math.min(120, Math.abs(distance) * 65);
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - time) / duration));
      if (t === 1) paint(current);
      else {
        paint(start + distance * (1 - (1 - t) ** 3));
        frame = requestAnimationFrame(tick);
      }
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
      const steps = Math.max(1, Math.round(Math.abs(dx) / drag.width));
      if (Math.abs(dx) > 32) commit(current + Math.sign(dx) * steps);
      else if (Math.abs(dx) < 7) commit(drag.hit);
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
  // Leave vertical scrolling and pinch zoom to the browser.
  root.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || drag || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!wheel) {
        cancel();
        wheel = true;
      }
      const delta =
        e.deltaX * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 270 : 1);
      const next =
        position + Math.sign(delta) * Math.min(0.8, Math.abs(delta) / 270);
      if (paused) position = next;
      else paint(next);
      clearTimeout(timer);
      timer = window.setTimeout(() => commit(Math.round(position)), 85);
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
