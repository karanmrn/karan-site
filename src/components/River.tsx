"use client";
import { compactDevice, monitorMotion, frameBudget } from "@/lib/motion";
import { stations } from "./world/useStations";
import { useEffect, useRef, useState } from "react";
import { useWorld } from "./world/World";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { landmarks } from "@/lib/london/city";
import { bindVoyage, flight, routeMotion } from "@/lib/london/voyage";
import { atmosphere } from "@/lib/london/weather";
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
    label: "Pubmaxxing",
    description: "I built a map of UK pubs and pint prices.",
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
  useEffect(monitorMotion, []);
  const node = useRef<HTMLCanvasElement>(null);
  const {
    daylight,
    conditions,
    sky,
    wire,
    scene: override,
    paused,
    pause,
    visit,
  } = useWorld();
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
  // Leave the still image unloaded until WebGL actually fails.
  const [ready, show] = useState<boolean>();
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
    (path === "/pub"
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
    air: atmosphere(conditions, sky),
    daylight,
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
    const budget = frameBudget("river");
    let resolution = compactDevice() ? 0.74 : 1;
    let route = flight(0);
    let sun = Number(document.documentElement.dataset.theme === "light");
    let trail: HTMLElement | null = null;
    let paint: ReturnType<typeof bindVoyage> | undefined;
    const advance = routeMotion();
    const touch = matchMedia("(pointer: coarse)");
    let destination = -1,
      leg = 1;
    let covered = false;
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
    const air = { ...state.air, drift: 0, flutter: 0 };
    const fields = Object.keys(state.air) as (keyof typeof state.air)[];
    const effects = [0, 0, 0, 0, 0];
    function draw(now: number) {
      frame = 0;
      if (document.hidden) return;
      const snap =
        !state.playing || !engine || state.expanded || lastTrip === -2;
      state.trip = advance(state.trip, destination, now, snap, touch.matches);
      // Keep driving the route even while a room covers the river canvas.
      // Otherwise the last wheel tick can strand the camera in a doorway.
      if (state.trip !== destination) wake();
      if (trail && (state.trip !== lastTrip || lastPaused !== !state.playing)) {
        route = flight(Math.max(0, state.trip));
        const stop =
          !state.playing || !engine
            ? Math.min(4, Math.round(state.trip))
            : route.stop;
        if (stop !== previousStop) {
          previousStop = stop;
          arrive(stop);
        }
        covered = paint?.(route, !state.playing || !engine, now) ?? false;
        delay = 0;
        lastTrip = state.trip;
        lastPaused = !state.playing;
      }
      if (!engine) return;
      if (
        !state.expanded &&
        (covered ||
          (!trail &&
            document.querySelector('main.walkspace[data-painted="true"]')))
      ) {
        // A theme change indoors should already be complete on exit.
        sun = Number(state.daylight);
        return;
      }
      if (state.playing && now - last < delay) {
        wake();
        return;
      }
      if (budget(now, state.playing && delay === 0)) {
        resolution = Math.max(0.6, resolution * 0.83);
        resize();
      }
      const dt = Math.min(64, now - last);
      last = now;
      if (state.playing) time += dt / 1000;
      // Ease between destinations. A paused or reduced-motion scene cuts directly.
      const amount = state.playing ? 1 - Math.exp(-dt * 0.011) : 1;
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
        ? Math.min(1, progress + dt / (260 + Math.abs(waypoint - from) * 42))
        : 1;
      scene = from + (waypoint - from) * progress ** 2 * (3 - 2 * progress);
      moving = progress < 1;
      const riding =
        state.trip > 0 && state.trip < 4.35 && !state.expanded && state.playing;
      const camera = riding ? route : undefined;
      if (camera) {
        scene = camera.scene;
        from = scene;
        progress = 1;
        waypoint = camera.scene;
        moving = state.trip !== destination;
      }
      sun = ease(sun, Number(state.daylight));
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
      // Integrate wind rather than multiplying elapsed time by the latest
      // speed. A new forecast must not jump the clouds across the skyline.
      const blend = state.playing ? 1 - Math.exp(-dt / 630) : 1;
      for (const field of fields)
        air[field] += (state.air[field] - air[field]) * blend;
      if (state.playing) {
        air.drift += air.east * dt * 0.001;
        air.flutter += (1.6 + air.wind * 4) * dt * 0.001;
      }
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
        sun,
        air,
        camera,
      );
      delay = moving || state.trip !== destination ? 0 : 31;
      if (state.playing) wake();
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    state.wake = wake;
    function resize() {
      const w = el.clientWidth,
        h = el.clientHeight;
      const ratio =
        resolution *
        Math.min(
          Math.max(devicePixelRatio, 1.25),
          2,
          Math.sqrt(2400000 / (w * h)),
        );
      const width = Math.max(1, Math.round(w * ratio)),
        height = Math.max(1, Math.round(h * ratio));
      if (el.width !== width) el.width = width;
      if (el.height !== height) el.height = height;
      update();
    }
    let loaded = false;
    async function populate() {
      const rows = await stations();
      if (!loaded) return;
      engine?.projects(
        rows
          .filter((r) => !r.fork)
          .slice(0, 6)
          .map((r) => r.name),
      );
      wake();
    }
    function initialise() {
      try {
        engine = createRenderer(el);
      } catch {
        engine = undefined;
      }
      lastTrip = -2;
      show(!!engine);
      if (loaded) void populate();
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
          el.parentElement?.style.removeProperty("--shore");
          el.parentElement?.style.removeProperty("--reading");
        }
        if (trail) trackSize.unobserve(trail);
        covered = false;
        trail = route;
        paint = route ? bindVoyage(route) : undefined;
        if (trail) trackSize.observe(trail);
        leg = route?.querySelector<HTMLElement>("#to-pub")?.offsetTop || 1;
        lastTrip = -2;
      }
      const actual = route ? Math.max(0, scrollY / leg) : -1;
      destination = Math.min(4.68, actual);
      const next = route
        ? actual >= 4.35
        : scrollY > Math.max(370, innerHeight * 0.52);
      if (next !== previousLower) {
        previousLower = next;
        scrolled(next);
      }
      state.scroll = !state.playing
        ? 0
        : route
          ? Math.min(1, actual / 4.68)
          : Math.min(
              1,
              scrollY /
                Math.max(
                  1,
                  document.documentElement.scrollHeight - innerHeight,
                ),
            );
      wake();
    }
    // Read layout only when the track changes, outside the scroll hot path.
    const trackSize = new ResizeObserver(() => {
      const size = trail?.querySelector<HTMLElement>("#to-pub")?.offsetTop || 1;
      if (size !== leg) {
        leg = size;
        lastTrip = -2;
        update();
      }
    });
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    window.addEventListener("pointermove", pointer);
    window.addEventListener("voyage", update);
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("visibilitychange", wake);

    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", initialise);

    initialise();
    const timer = window.setTimeout(() => {
      loaded = true;
      if (engine) void populate();
    }, 2200);
    update();
    return () => {
      cancelAnimationFrame(frame);
      loaded = false;
      clearTimeout(timer);
      engine?.dispose();
      observer.disconnect();
      trackSize.disconnect();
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
    state.daylight = daylight;
    state.air = atmosphere(conditions, sky);
    state.sky = sky;
    state.wire = wire;
    state.playing = playing;
    state.expanded = tour;
    state.scene = target;
    window.dispatchEvent(new Event("voyage"));
    state.wake();
    document.getElementById("portfolio")!.inert = tour;
  }, [
    active,
    playing,
    tour,
    target,
    daylight,
    conditions,
    sky,
    wire,
    floor,
    path,
  ]);
  useEffect(() => {
    const state = request.current;
    state.pan = 0;
    state.tilt = 0;
    state.wake();
    if (tour) node.current?.focus({ preventScroll: true });
  }, [tour, target]);
  function step(direction: number) {
    if (path === "/" && !tour && !lower && (scrollY > 5 || playing)) {
      const id = ["bridge", "pub", "os", "projects", "contributions"][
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
      data-home={path === "/"}
      data-lower={lower}
      data-ride={path === "/" && stop > 0 && !lower && !tour}
      data-place={station}
      data-live={ready}
      aria-label={daylight ? "London by day" : "London after dark"}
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
            {daylight ? "London by day" : "London after dark"}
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
