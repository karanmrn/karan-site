"use client";
import { useEffect, useRef, useState } from "react";
import { useWorld } from "./world/World";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { landmarks } from "@/lib/london/city";
import { bindVoyage, flight } from "@/lib/london/voyage";
import { createRenderer } from "@/lib/london/renderer";

function destination(path: string) {
  if (path === "/") return 0;
  if (path === "/projects") return 1;
  if (path.startsWith("/writing")) return 3;
  if (path === "/about" || path === "/x") return 4;
  return 2;
}
const tourLinks = [
  {
    href: "/",
    label: "Home",
    description:
      "London is where I build AI systems and plan my next night out.",
  },
  {
    href: "/pub",
    label: "Enter the pub",
    description:
      "My imaginary local, named after the app I built for finding real pubs.",
  },
  {
    href: "/resume",
    label: "Experience",
    description: "From reporting pipelines in Delhi to AI platforms in the UK.",
  },
  {
    href: "/writing",
    label: "Writing",
    description: "Notes on how data shapes the decisions people make.",
  },
  {
    href: "/about",
    label: "About me",
    description:
      "My life in London, what’s on my desk and what I do after hours.",
  },
];
const actions = [
  ["Raise the bridge", "Lower the bridge"],
  ["Switch to blue lights", "Switch to warm lights"],
  ["Light up the Shard", "Restore the skyline"],
  ["Turn the wheel", "Turn the wheel"],
  ["Change the clock light", "Restore the clock light"],
];
const icons = {
  back: "M20 12H4m7 7-7-7 7-7",
  next: "M4 12h16m-7-7 7 7-7 7",
  pause: "M9 5v14m6-14v14",
  play: "M7 4v16l12-8z",
  expand: "M4 10V4h6m4 0h6v6m0 4v6h-6M4 14v6h6",
  close: "M5 5l14 14M5 19 19 5",
};
function Control({
  icon,
  label,
  onClick,
}: {
  icon: keyof typeof icons;
  label: string;
  onClick: () => void;
}) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}>
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={icon === "pause" ? 2.8 : 1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={icons[icon]} />
      </svg>
      {icon === "expand" && <span className="city-label">City view</span>}
    </button>
  );
}

export function River() {
  const path = usePathname();
  const node = useRef<HTMLCanvasElement>(null);
  const { sky, wire, scene: override, paused, pause, visit } = useWorld();
  const playing = !paused;
  const setPlaying = (value: boolean) => pause(!value);
  const room = ["/os", "/after-hours", "/seasons", "/pub", "/x"].includes(path);
  const [floor, setFloor] = useState(0);
  useEffect(() => {
    function floorFromHash() {
      setFloor(Number(location.hash.match(/^#floor-([1-4])$/)?.[1] || 0));
    }
    const id = requestAnimationFrame(floorFromHash);
    window.addEventListener("hashchange", floorFromHash);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("hashchange", floorFromHash);
    };
  }, [path]);
  const [ready, show] = useState(false);
  const [tour, expand] = useState(false);

  useEffect(() => {
    const open = () => expand(true);
    window.addEventListener("tour-open", open);
    return () => window.removeEventListener("tour-open", open);
  }, []);
  const [lower, scrolled] = useState(false);
  const [stop, arrive] = useState(0);
  const [choice, select] = useState<{ key: string; index: number } | null>(
    null,
  );
  const auto =
    override ??
    ((path === "/" && lower) || path === "/pub"
      ? 1
      : path === "/after-hours"
        ? 3
        : path === "/"
          ? stop
          : destination(path));
  const key = path + ":" + auto + ":" + tour;
  const target = choice?.key === key ? choice.index : auto;
  const [active, setActive] = useState([0, 0, 0, 0, 0]);
  const request = useRef({
    effects: active,
    sky,
    wire,
    floor,
    scene: target,
    playing: false,
    expanded: false,
    pan: 0,
    tilt: 0,
    scroll: 0,
    trip: -1,
    wake: () => {},
  });
  useEffect(() => {
    const el = node.current!,
      state = request.current;

    const small = matchMedia("(max-width: 820px)");
    let engine: ReturnType<typeof createRenderer>;
    let frame = 0,
      scene = state.scene,
      from = scene,
      waypoint = scene,
      progress = 1,
      pan = 0,
      tilt = 0,
      zoom = 0,
      scroll = 0,
      last = 0,
      delay = 0;
    let trail: HTMLElement | null = null;
    let paint: ReturnType<typeof bindVoyage> | undefined;
    let lastTrip = -2,
      lastPaused = false;
    let seed = Math.random() * 6.28;
    try {
      const saved = sessionStorage.getItem("london-seed");
      if (saved !== null && Number(saved) >= 0 && Number(saved) <= 6.28)
        seed = Number(saved);
      else sessionStorage.setItem("london-seed", String(seed));
    } catch {
      /* An ephemeral seed works without storage. */
    }
    let time = seed;
    const effects = [0, 0, 0, 0, 0];
    function draw(now: number) {
      frame = 0;
      if (document.hidden) return;
      if (trail && (state.trip !== lastTrip || lastPaused !== !state.playing)) {
        paint?.(Math.max(0, state.trip), !state.playing || !engine);
        delay = 0;
        lastTrip = state.trip;
        lastPaused = !state.playing;
      }
      if (!engine) return;
      if (
        !state.expanded &&
        document.querySelector(
          'main.walkspace[data-painted="true"], .spatial:not([inert]) .walkspace[data-painted="true"]',
        )
      )
        return;
      if (state.playing && now - last < delay) {
        wake();
        return;
      }
      const dt = Math.min(64, now - last);
      last = now;
      if (state.playing) time += dt / 1000;
      // Ease between destinations. A paused or reduced-motion scene cuts directly.
      const amount = state.playing ? 1 - Math.exp(-dt * 0.0047) : 1;
      let moving = false;
      function ease(value: number, to: number) {
        if (Math.abs(value - to) < 0.0008) return to;
        moving = true;
        return value + (to - value) * amount;
      }
      if (waypoint !== state.scene) {
        waypoint = state.scene;
        from = scene;
        progress = 0;
      }
      progress = state.playing
        ? Math.min(1, progress + dt / (1100 + Math.abs(waypoint - from) * 220))
        : 1;
      scene = from + (waypoint - from) * progress ** 2 * (3 - 2 * progress);
      moving = progress < 1;
      const riding =
        state.trip > 0 && state.trip < 4.35 && !state.expanded && state.playing;
      const camera = riding ? flight(state.trip) : undefined;
      if (camera) {
        scene = camera.scene;
        from = scene;
        progress = 1;
        waypoint = state.scene;
      }
      pan = ease(pan, state.pan);
      tilt = ease(tilt, state.tilt);
      zoom = ease(zoom, Number(state.expanded));
      scroll = ease(scroll, state.scroll);
      for (let i = 0; i < effects.length; i++)
        effects[i] = ease(effects[i], state.effects[i]);
      const lift =
        camera && state.trip < 0.5
          ? 0.5 * Math.sin(Math.min(1, state.trip * 2) * Math.PI) ** 2
          : 0;
      engine.render(
        scene,
        time,
        pan,
        tilt,
        scroll,
        zoom,
        small.matches,
        seed,
        lift ? [Math.max(effects[0], lift), ...effects.slice(1)] : effects,
        state.sky,
        state.wire,
        state.floor,
        camera,
      );
      delay = moving ? 0 : 31;
      if (state.playing) wake();
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    state.wake = wake;
    function resize() {
      const w = el.clientWidth,
        h = el.clientHeight;
      const ratio = Math.min(
        Math.max(devicePixelRatio, 1.25),
        2,
        Math.sqrt(2400000 / (w * h)),
      );
      el.width = Math.max(1, Math.round(w * ratio));
      el.height = Math.max(1, Math.round(h * ratio));
      update();
    }
    function initialise() {
      try {
        engine = createRenderer(el);
      } catch {
        engine = undefined;
      }
      lastTrip = -2;
      show(!!engine);
      resize();
    }
    function lost(e: Event) {
      e.preventDefault();
      engine = undefined;
      lastTrip = -2;
      wake();
      show(false);
      expand(false);
    }
    function pointer(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        !state.playing ||
        state.expanded ||
        e.buttons
      )
        return;
      state.pan = e.clientX / innerWidth - 0.5;
      state.tilt = e.clientY / innerHeight - 0.5;
    }
    let previousLower = false,
      previousStop = -1;
    function update() {
      const route = document.getElementById("voyage");
      if (route !== trail) {
        if (!route) {
          el.parentElement?.style.removeProperty("--arrival");
          el.parentElement?.style.removeProperty("--travel-fade");
        }
        trail = route;
        paint = route ? bindVoyage(route) : undefined;
        lastTrip = -2;
      }
      const step = route?.querySelector<HTMLElement>("#to-pub")?.offsetTop || 1;
      state.trip = route ? Math.max(0, scrollY / step) : -1;
      const next = route
        ? state.trip >= 4.35
        : scrollY > Math.max(370, innerHeight * 0.52);
      if (route) {
        const stop =
          state.playing && engine
            ? flight(state.trip).stop
            : Math.min(4, Math.round(state.trip));
        if (previousStop !== stop) {
          previousStop = stop;
          arrive(stop);
        }
      }
      if (next !== previousLower) {
        previousLower = next;
        scrolled(next);
      }
      state.scroll = state.playing
        ? Math.min(
            1,
            scrollY /
              Math.max(1, document.documentElement.scrollHeight - innerHeight),
          )
        : 0;
      wake();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    window.addEventListener("pointermove", pointer);
    window.addEventListener("voyage", update);
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("visibilitychange", wake);

    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", initialise);

    initialise();
    update();
    return () => {
      cancelAnimationFrame(frame);
      engine?.dispose();
      observer.disconnect();
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("voyage", update);
      window.removeEventListener("scroll", update);
      document.removeEventListener("visibilitychange", wake);

      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", initialise);
    };
  }, []);
  useEffect(() => {
    const state = request.current;
    state.floor = path === "/resume" ? floor : 0;
    state.effects = active;
    state.sky = sky;
    state.wire = wire;
    state.playing = playing;
    state.expanded = tour;
    state.scene = target;
    window.dispatchEvent(new Event("voyage"));
    state.wake();
    document.getElementById("portfolio")!.inert = tour;
  }, [active, playing, tour, target, sky, wire, floor, path]);
  useEffect(() => {
    const state = request.current;
    state.pan = 0;
    state.tilt = 0;
    state.wake();
    if (tour) node.current?.focus({ preventScroll: true });
  }, [tour, target]);
  function step(direction: number) {
    if (path === "/" && !tour && !lower && (scrollY > 5 || playing)) {
      const id = ["bridge", "pub", "os", "after-hours", "x"][
        (stop + direction + 5) % 5
      ];
      document
        .getElementById("to-" + id)
        ?.scrollIntoView({ behavior: paused ? "instant" : "smooth" });
      return;
    }
    const to = (target + direction + landmarks.length) % landmarks.length;
    select({ key, index: to });
    visit(landmarks[to]);
  }
  function interact() {
    setActive((prev) =>
      prev.map((v, i) => (i !== target ? v : i === 3 ? v + 1 : 1 - v)),
    );
  }
  const drag = useRef<{ x: number; y: number } | null>(null);
  const station = target,
    title = landmarks[station],
    link = tourLinks[station];
  return (
    <figure
      className="river"
      data-tour={tour}
      data-room={room}
      data-paused={paused}
      data-wire={wire}
      data-home={path === "/" && !lower}
      data-ride={path === "/" && stop > 0 && !lower && !tour}
      data-place={station}
      data-live={ready}
      aria-label="London after dark"
      onKeyDown={(e) => {
        if (e.key === "Escape") expand(false);
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <canvas
        ref={node}
        tabIndex={tour ? 0 : -1}
        data-ready={ready}
        aria-label={
          title +
          ". Drag to pan. Use left and right arrows to visit another landmark."
        }
        onPointerDown={(e) => {
          if (!e.isPrimary) return;
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const last = drag.current;
          if (!last || !e.isPrimary) return;
          const state = request.current;
          state.pan = Math.max(
            -2,
            Math.min(2, state.pan + (last.x - e.clientX) / 130),
          );
          state.tilt = Math.max(
            -1,
            Math.min(1, state.tilt + (last.y - e.clientY) / 180),
          );
          last.x = e.clientX;
          last.y = e.clientY;
          state.wake();
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      />
      <div className="night-shade" />
      {tour && (
        <>
          <div className="tour-label">
            London after dark{" "}
            <span>
              {ready ? "Drag to look around" : "Use the arrows to explore"}
            </span>
          </div>
          <div className="tour-stop" key={station}>
            <h2>{title}</h2>
            <p>{link.description}</p>
            {ready && (
              <button className="local-action" onClick={interact}>
                {actions[target][active[target] ? 1 : 0]}
              </button>
            )}
            <Link
              href={link.href}
              onClick={() => {
                expand(false);
                select(null);
                window.scrollTo({ top: 0, behavior: "instant" });
              }}
            >
              {link.label} ↗
            </Link>
          </div>
        </>
      )}
      {tour && (
        <div className="taxi">
          <span>Black cab</span>
          {landmarks.map((name, i) => (
            <button
              aria-label={"Ride to " + name}
              aria-pressed={target === i}
              key={name}
              onClick={() => {
                select({ key, index: i });
                visit(name);
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
      <figcaption>
        <div className="station" aria-live="polite">
          <span>
            0{station + 1} <i /> 05
          </span>
          {title}
        </div>
        <div className="travel">
          <Control
            label="Previous landmark"
            icon="back"
            onClick={() => step(-1)}
          />
          <Control label="Next landmark" icon="next" onClick={() => step(1)} />
        </div>
        {ready && (
          <Control
            label={playing ? "Pause animation" : "Play animation"}
            icon={playing ? "pause" : "play"}
            onClick={() => setPlaying(!playing)}
          />
        )}
        <Control
          label={tour ? "Close city view" : "Explore the city"}
          icon={tour ? "close" : "expand"}
          onClick={() => expand(!tour)}
        />
      </figcaption>
    </figure>
  );
}
