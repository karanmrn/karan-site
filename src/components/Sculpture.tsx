"use client";
import { useEffect, useRef, useState } from "react";
import { createSculpture } from "@/lib/sculpture";

export function Sculpture() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const motion = useRef({
    x: 0,
    y: 0,
    seed: 0,
    drag: false,
    playing: false,
    pointerX: 0,
    pointerY: 0,
  });
  useEffect(() => {
    const el = canvas.current!;
    const state = motion.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => {
      state.playing = !reduced.matches;
      setRunning(state.playing);
      wake();
    };

    let mesh = createSculpture(el);
    let visible = true,
      dirty = true,
      time = 0,
      last = 0,
      frame = 0;
    state.seed = Math.random();
    try {
      const saved = sessionStorage.getItem("knot");
      if (saved !== null && Number(saved) >= 0 && Number(saved) < 1)
        state.seed = Number(saved);
      else sessionStorage.setItem("knot", String(state.seed));
    } catch {
      /* Browsing without storage still supports rotation. */
    }
    let prev = "";
    function tick(now: number) {
      frame = 0;
      if (!visible || !mesh) return;
      const animate = state.playing && !state.drag;
      if (animate && now - last < 32) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (animate) time += Math.min(50, now - last) / 1000;
      last = now;
      const { x, y, seed } = state;
      const key = [x, y, seed].join();
      if (dirty || animate || key !== prev) {
        mesh.draw(
          x + 0.18 + 0.26 * Math.sin(time * 0.33 + seed),
          y - 0.27 + 0.27 * Math.sin(time * 0.42),
          0.43 + seed * 0.32 + time * 0.09,
          seed,
        );
        dirty = false;
        prev = key;
      }
      if (animate) frame = requestAnimationFrame(tick);
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(tick);
    }
    function resize() {
      el.width = el.height = Math.min(
        1360,
        Math.round(el.clientWidth * Math.max(1.6, devicePixelRatio)),
      );
      dirty = true;
      wake();
    }
    preference();
    reduced.addEventListener("change", preference);
    const size = new ResizeObserver(resize);
    size.observe(el);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    intersection.observe(el);
    const lost = (event: Event) => {
      event.preventDefault();
      mesh = undefined;
      setReady(false);
    };
    const restore = () => {
      mesh = createSculpture(el);
      setReady(!!mesh);
      resize();
    };
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", restore);
    el.addEventListener("update", wake);
    setReady(!!mesh);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      size.disconnect();
      mesh?.dispose();
      reduced.removeEventListener("change", preference);
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", restore);
      el.removeEventListener("update", wake);
    };
  }, []);
  const stateChange = () => canvas.current?.dispatchEvent(new Event("update"));
  const rotate = (dx: number, dy: number) => {
    motion.current.y += dx;
    motion.current.x += dy;
    stateChange();
  };
  return (
    <figure className="sculpture">
      <canvas
        ref={canvas}
        data-ready={ready}
        aria-hidden={!ready}
        tabIndex={ready ? 0 : -1}
        aria-label="Metal knot. Drag or use arrow keys to rotate."
        role="img"
        onPointerDown={(e) => {
          if (!e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          motion.current.drag = true;
          motion.current.pointerX = e.clientX;
          motion.current.pointerY = e.clientY;
        }}
        onPointerMove={(e) => {
          if (
            e.isPrimary &&
            e.currentTarget.hasPointerCapture(e.pointerId) &&
            motion.current.drag
          ) {
            const state = motion.current;
            rotate(
              (state.pointerX - e.clientX) * 0.009,
              (e.clientY - state.pointerY) * 0.009,
            );
            state.pointerX = e.clientX;
            state.pointerY = e.clientY;
          }
        }}
        onLostPointerCapture={() => {
          motion.current.drag = false;
          stateChange();
        }}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            rotate(
              e.key === "ArrowRight" ? -0.16 : e.key === "ArrowLeft" ? 0.16 : 0,
              e.key === "ArrowUp" ? -0.16 : e.key === "ArrowDown" ? 0.16 : 0,
            );
          }
        }}
      />
      {ready && (
        <figcaption>
          <button
            aria-label="Change shape"
            title="Change shape"
            onClick={() => {
              motion.current.seed = (motion.current.seed + 0.381966) % 1;
              rotate(0.45, 0.18);
            }}
          >
            <svg viewBox="0 0 24 24">
              <path d="M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3.5M14 9c1-2 2-3 4-3h3m-3-3 3 3-3 3" />
            </svg>
          </button>
          <span>Drag to rotate</span>
          <button
            aria-label={running ? "Pause animation" : "Play animation"}
            title={running ? "Pause" : "Play"}
            onClick={() => {
              motion.current.playing = !running;
              setRunning(!running);
              stateChange();
            }}
          >
            <svg viewBox="0 0 24 24">
              {running ? (
                <path strokeWidth="3" d="M8 5v14m8-14v14" />
              ) : (
                <path d="M7 5l12 7-12 7z" />
              )}
            </svg>
          </button>
        </figcaption>
      )}
    </figure>
  );
}
