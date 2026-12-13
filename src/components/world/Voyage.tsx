"use client";
import { Walk } from "./Walk";
import {
  useEffectEvent,
  useState,
  useEffect,
  type ReactNode,
  type CSSProperties,
} from "react";

import { previous, remember } from "./trail";
import { usePassage } from "./Passage";
import { Arrow } from "../Contact";
import { Source } from "../Source";
import { useWorld } from "./World";

const line = [
  ["bridge", "Tower Bridge"],
  ["pub", "Pubmaxxing"],
  ["os", "Karan OS"],
  ["projects", "Open source"],
  ["contributions", "Contributions"],
];
const route =
  "M8 29H42 Q47 29 51 24L61 14Q65 10 71 10H111Q117 10 122 15L135 28Q140 33 147 33H187Q192 33 198 27L211 14Q215 10 221 10H265Q271 10 276 15L286 25Q290 29 298 29H328";
const dots = [
  [8, 29],
  [88, 10],
  [167, 33],
  [246, 10],
  [328, 29],
];

export function FlightLink() {
  const { sound } = useWorld();
  const [last, setLast] = useState<ReturnType<typeof previous>>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => setLast(previous()));
    const clear = () => setLast(null);
    window.addEventListener("clear-trail", clear);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("clear-trail", clear);
    };
  }, []);
  return (
    <a className="fly" href={last?.href ?? "#to-pub"}>
      <span>{last ? "Resume " + last.name : "Fly through London"}</span>
      <Arrow down />
      <small>
        {sound.error
          ? "Sound unavailable"
          : sound.volume
            ? "M to mute"
            : "With sound"}
      </small>
    </a>
  );
}
export function Voyage({ children }: { children: ReactNode }) {
  const {
    paused,
    visit,
    sound: { setVolume, volume },
  } = useWorld();
  const travel = usePassage();
  const begin = useEffectEvent((href: string) => {
    if (!volume) setVolume(0.39);
    if (href.startsWith("/")) travel(href);
  });
  useEffect(() => {
    let timer: number;
    let cleared = false;
    function save() {
      if (cleared) return;
      const id = document.querySelector("#voyage .stop:not([inert])")?.id;
      if (id) remember("#to-" + id.slice(5));
    }
    const settle = () => {
      cleared = false;
      clearTimeout(timer);
      timer = window.setTimeout(save, 500);
    };
    const clear = () => {
      cleared = true;
      clearTimeout(timer);
    };
    settle();
    window.addEventListener("clear-trail", clear);
    window.addEventListener("scroll", settle, { passive: true });
    window.addEventListener("pagehide", save);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("clear-trail", clear);
      window.removeEventListener("scroll", settle);
      window.removeEventListener("pagehide", save);
    };
  }, []);

  useEffect(() => {
    // Browser Back can restore the fragment before Next mounts the stops.
    // Resolve it again when the scroll track is ready, including reduced motion.
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.classList.contains("mooring")) {
        target.scrollIntoView({ behavior: "instant" });
      }
      window.dispatchEvent(new Event("voyage"));
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const start = document.querySelector<HTMLAnchorElement>(".fly");
    if (!start) return;
    let id = 0;
    const abort = (event?: Event) => {
      if (event instanceof KeyboardEvent && event.key.toLowerCase() === "m")
        return;
      cancelAnimationFrame(id);
      id = 0;
    };
    function depart(e: MouseEvent) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      abort();
      const href = (e.currentTarget as HTMLAnchorElement).getAttribute("href")!;
      begin(href);
      if (href.startsWith("/")) return;
      const from = scrollY,
        to = document.getElementById(href.slice(1))!.offsetTop;
      if (paused || href !== "#to-pub") {
        window.scrollTo({ top: to, behavior: "instant" });
        window.history.replaceState(null, "", href);
        return;
      }
      const when = performance.now();
      function frame(now: number) {
        const t = Math.min(1, (now - when) / 1720);
        const distance = t * t * (3 - 2 * t) * 0.4 + t * 0.6;
        window.scrollTo({
          top: from + (to - from) * distance,
          behavior: "instant",
        });
        if (t < 1) id = requestAnimationFrame(frame);
        else window.history.replaceState(null, "", "#to-pub");
      }
      id = requestAnimationFrame(frame);
    }
    const options = new AbortController();
    for (const name of ["wheel", "touchstart", "pointerdown", "keydown"])
      window.addEventListener(name, abort, {
        passive: true,
        signal: options.signal,
      });
    start.addEventListener("click", depart, { signal: options.signal });
    return () => {
      abort();
      options.abort();
    };
  }, [paused]);
  return (
    <div id="voyage">
      {line.map(([slug], i) => (
        <span
          className="mooring"
          key={slug}
          id={"to-" + slug}
          style={{ top: "calc(var(--leg) * " + i + ")" }}
        />
      ))}
      <span
        className="mooring"
        id="to-after-hours"
        style={{ top: "calc(var(--leg)*3)" }}
      />
      <span
        className="mooring"
        id="to-x"
        style={{ top: "calc(var(--leg)*4)" }}
      />
      <div className="onboard">
        {children}
        <div className="passing" aria-hidden="true" />
        {(["pub", "os"] as const).map((slug, i) => (
          <section
            className="stop spatial"
            id={"stop-" + slug}
            data-scene={i + 1}
            key={slug}
            inert
          >
            <Walk room={slug} tour />
          </section>
        ))}
        <section
          className="stop source-stop"
          data-scene="3"
          id="stop-projects"
          inert
        >
          <Source />
        </section>
        <section
          className="stop source-stop"
          data-scene="4"
          id="stop-contributions"
          inert
        >
          <Source merged />
        </section>
        <nav aria-label="Along the Thames" className="line-map">
          <div className="river-line">
            <svg viewBox="0 0 336 43" fill="none" aria-hidden="true">
              <path
                d={route}
                stroke="#9db6d1"
                strokeWidth="2.5"
                opacity=".56"
              />
              <path
                className="traced"
                pathLength="1"
                d={route}
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray="1"
                strokeDashoffset="1"
              />
            </svg>
            {line.map(([id, label], i) => (
              <a
                key={id}
                href={"#to-" + id}
                title={label}
                aria-label={label}
                style={
                  {
                    left: dots[i][0] / 3.36 + "%",
                    top: dots[i][1] / 0.43 + "%",
                  } as CSSProperties
                }
                onClick={(e) => {
                  e.preventDefault();
                  window.history.replaceState(null, "", "#to-" + id);
                  visit(label);
                  document.getElementById("to-" + id)?.scrollIntoView({
                    behavior: paused ? "instant" : "smooth",
                  });
                }}
              >
                <i />
                <span>{label}</span>
              </a>
            ))}
          </div>
          <a className="trace-start" href="#to-pub">
            Scroll the Thames <span>↓</span>
          </a>
        </nav>
      </div>
    </div>
  );
}
