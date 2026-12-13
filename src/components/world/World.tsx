"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { music, spotifyProfile } from "@/data/music";
import { routes } from "@/data/chapters";
import { useDaylight, setMode } from "./theme";
import { useWeather } from "./useWeather";
import type { LondonWeather } from "@/lib/london/weather";
import { useSound } from "./useSound";
import { atmosphere } from "@/lib/london/weather";
import { remember, forget } from "./trail";
import { Evie } from "./Evie";

export const skies = [
  "Live London",
  "Midnight",
  "Sunrise",
  "Golden hour",
  "Rain",
];
type UserWorld = {
  sound: ReturnType<typeof useSound>;
  daylight: boolean;
  track: number;
  radio: (i: number) => void;
  sky: number;
  conditions: LondonWeather | null;
  weather: (i: number) => void;
  scene: number | null;
  go: (i: number | null) => void;
  wire: boolean;
  scan: (b: boolean) => void;
  history: string[];
  visit: (s: string) => void;
  ask: () => void;
  menu: () => void;
  paused: boolean;
  pause: (v: boolean) => void;
};
const World = createContext<UserWorld | null>(null);
export function useWorld() {
  return useContext(World)!;
}

export function Narrate({ text }: { text: string }) {
  const [talk, set] = useState(false),
    [error, fail] = useState(false);
  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
    },
    [],
  );
  return (
    <button
      className="chip"
      onClick={() => {
        if (!window.speechSynthesis) {
          fail(true);
          return;
        }
        speechSynthesis.cancel();
        if (talk) {
          set(false);
          return;
        }
        const voice = new SpeechSynthesisUtterance(text);
        voice.lang = "en-GB";
        voice.rate = 0.97;
        voice.onend = () => set(false);
        voice.onerror = () => {
          set(false);
          fail(true);
        };
        set(true);
        speechSynthesis.speak(voice);
      }}
    >
      {talk
        ? "Stop narration"
        : error
          ? "Voice unavailable"
          : "▷ Computer narration"}
    </button>
  );
}
export function Universe({ children }: { children: ReactNode }) {
  const path = usePathname();
  const daylight = useDaylight();
  const [sky, weather] = useState(0),
    [wire, scan] = useState(false),
    [scene, go] = useState<number | null>(null);
  const conditions = useWeather(sky === 0);
  const [history, save] = useState<string[]>([]),
    [track, select] = useState(-1),
    [mini, minimise] = useState(false),
    [paused, pause] = useState(false);
  const sound = useSound(path, atmosphere(conditions, sky).rain, track >= 0);
  useEffect(() => {
    remember(path);
  }, [path]);
  useEffect(() => {
    function mute(e: KeyboardEvent) {
      if (
        e.key.toLowerCase() !== "m" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.repeat ||
        (e.target as Element)?.closest?.(
          "textarea,input,select,[contenteditable]",
        )
      )
        return;
      sound.setVolume(sound.volume ? 0 : 0.39);
    }
    window.addEventListener("keydown", mute);
    return () => window.removeEventListener("keydown", mute);
  }, [sound]);
  const settings = useRef<HTMLDialogElement>(null),
    guide = useRef<HTMLDialogElement>(null);
  function ask() {
    guide.current?.showModal();
  }
  function menu() {
    settings.current?.showModal();
  }
  function radio(i: number) {
    select(i);
    minimise(false);
  }
  function visit(name: string) {
    save((prev) => [...prev.filter((s) => s !== name), name].slice(-24));
  }
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => pause(reduce.matches);
    const onKey = (e: KeyboardEvent) => {
      if (
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.repeat ||
        document.querySelector("dialog[open]") ||
        (e.target as HTMLElement).closest(
          "input,textarea,select,[contenteditable]",
        )
      )
        return;
      if (e.key.toLowerCase() === "x") scan((on) => !on);
      if (e.key === "?") ask();
    };
    const id = requestAnimationFrame(() => {
      sync();
      try {
        const state = JSON.parse(localStorage.getItem("szn:v1") || "{}");
        if (Array.isArray(state.history))
          save(
            state.history
              .filter((s: unknown) => typeof s === "string")
              .slice(-24),
          );
        // Migrate the previous default midnight sky. Keep explicit presets.
        if (Number.isInteger(state.sky) && skies[state.sky])
          weather(state.sky === 1 && !state.liveSky ? 0 : Number(state.sky));
      } catch {}
    });
    window.addEventListener("keydown", onKey);
    reduce.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", onKey);
      reduce.removeEventListener("change", sync);
    };
  }, []);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      minimise(true);
      settings.current?.close();
      guide.current?.close();
      visit(path === "/" ? "Home" : path.slice(1).replaceAll("-", " "));
    });
    return () => cancelAnimationFrame(id);
  }, [path]);
  useEffect(() => {
    if (history.length)
      try {
        localStorage.setItem(
          "szn:v1",
          JSON.stringify({ sky, history, liveSky: true }),
        );
      } catch {}
  }, [history, sky]);
  const item = music[track];
  return (
    <World.Provider
      value={{
        daylight,
        sound,
        conditions,
        sky,
        weather,
        wire,
        scan,
        scene,
        go,
        history,
        visit,
        track,
        radio,
        ask,
        menu,
        paused,
        pause,
      }}
    >
      {children}
      <dialog
        className="world-menu"
        ref={settings}
        aria-label="Your London"
        onClick={(e) => {
          if (e.currentTarget === e.target) settings.current?.close();
        }}
      >
        <div className="sheet">
          <form method="dialog">
            <button aria-label="Close">×</button>
          </form>
          <small className="eyebrow">Your London</small>
          <h2>Where to?</h2>
          <label className="sound-level">
            <span>
              Spatial sound ·{" "}
              {sound.error
                ? "Unavailable"
                : sound.volume
                  ? Math.round(sound.volume * 100) + "%"
                  : "Off"}{" "}
              <kbd>M</kbd>
            </span>
            <input
              aria-label="Spatial sound volume"
              type="range"
              min="0"
              max="100"
              value={Math.round(sound.volume * 100)}
              onChange={(e) => sound.setVolume(+e.target.value / 100)}
            />
          </label>
          <div className="options settings">
            <button className="chip" onClick={() => setMode("system")}>
              Use device theme
            </button>
            {skies.map((s, i) => (
              <button
                className="chip"
                key={s}
                aria-pressed={sky === i}
                onClick={() => weather(i)}
              >
                {i === 1 && daylight ? "Daylight" : s}
              </button>
            ))}
            <button
              className="chip"
              aria-pressed={wire}
              onClick={() => scan(!wire)}
            >
              X-ray · X
            </button>
            <button
              className="chip"
              onClick={() => {
                settings.current?.close();
                window.dispatchEvent(new Event("tour-open"));
              }}
            >
              City view
            </button>
            <button className="chip" onClick={() => pause(!paused)}>
              {paused ? "Resume motion" : "Pause motion"}
            </button>
          </div>
          {conditions && (
            <small>
              London weather from{" "}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open-Meteo
              </a>{" "}
              · {Math.round(conditions.wind)} km/h wind
            </small>
          )}
          {history.length > 1 && (
            <small>Your trail · {history.slice(-5).join(" / ")}</small>
          )}
          {routes.map((r) => (
            <Link
              className="route-link"
              key={r.name}
              href={r.path}
              onClick={() => settings.current?.close()}
            >
              <b>{r.name} ↗</b>
              <span>{r.words}</span>
            </Link>
          ))}
          <button
            className="copy"
            onClick={() => {
              forget();
              save([]);
              weather(0);
              scan(false);
              try {
                localStorage.removeItem("szn:v1");
                localStorage.removeItem("szn:record");
                sessionStorage.removeItem("interest");
              } catch {}
            }}
          >
            Clear my trail on this device
          </button>
        </div>
      </dialog>
      <dialog
        className="guide"
        onClose={() => {
          if (path !== "/seasons") go(null);
          window.speechSynthesis?.cancel();
        }}
        ref={guide}
        aria-label="Ask Evie"
        onClick={(e) => {
          if (e.currentTarget === e.target) guide.current?.close();
        }}
      >
        <Evie close={() => guide.current?.close()} />
      </dialog>
      {item && (
        <aside className="broadcast" data-mini={mini} aria-label="Karan Radio">
          <button onClick={() => minimise(!mini)} aria-expanded={!mini}>
            <i /> Karan Radio · {item.name}
          </button>
          <button aria-label="Close player" onClick={() => radio(-1)}>
            ×
          </button>
          <div>
            <iframe
              title="Spotify player"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              src={
                "https://open.spotify.com/embed/" +
                item.uri.slice(8).replace(":", "/")
              }
              width="100%"
              height="152"
            />
            <a href={item.url} target="_blank" rel="noreferrer">
              Open in Spotify ↗
            </a>
            <a href={spotifyProfile} target="_blank" rel="noreferrer">
              Karan’s profile ↗
            </a>
          </div>
        </aside>
      )}
    </World.Provider>
  );
}
