"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { atmosphere } from "@/lib/london/weather";
import { compactDevice } from "@/lib/motion";
import { useRoomNews } from "./useRoomNews";
import { useWorld } from "./World";
import { usePassage, Passage } from "./Passage";
import { paintPrint } from "@/lib/rooms/prints";
import type { Room } from "@/lib/rooms/kit";
import type { buildRoom } from "@/lib/rooms/walk";

const Finder = dynamic(() => import("./Finder").then((m) => m.Finder), {
  loading: () => <p>Opening search…</p>,
});
const places = {
  pub: {
    title: "Pubmaxxing",
    hint: "Open pubmaxxing.com in a new tab",
    items: [],
  },
  os: {
    title: "Karan OS",
    hint: "MacBook Pro · Qwen 4 · 4 × NVIDIA DGX Spark",
    items: [],
  },
  "after-hours": {
    title: "After Hours",
    hint: "Tap the sign for music or the car to race",
    items: [
      ["Pit wall", "/after-hours?mode=garage"],
      ["Lewis Hamilton", "lewis"],
      ["Favourite songs", "/after-hours?mode=radio"],
    ],
  },
};
const fans = [
  ["Sam Altman", "sama"],
  ["Elon Musk", "elonmusk"],
  ["Jensen Huang", "nvidia"],
];
function StudioArt({ index }: { index: number }) {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current!;
    paintPrint(canvas.getContext("2d")!, index, canvas.height);
  }, [index]);
  return (
    <canvas
      aria-hidden="true"
      ref={surface}
      width="960"
      height="1100"
      className="studio-print"
    />
  );
}
type Engine = ReturnType<typeof buildRoom>;
export function Walk({
  room,
  tour = false,
  children,
}: {
  room: Room;
  tour?: boolean;
  children?: ReactNode;
}) {
  const {
    ask,
    radio,
    daylight,
    paused,
    wire,
    visit,
    sky,
    conditions,
    sound: { listen },
  } = useWorld();
  const news = useRoomNews(room);
  const interior = { air: atmosphere(conditions, sky), day: daylight, news };
  const travel = usePassage();
  const canvas = useRef<HTMLCanvasElement>(null),
    tip = useRef<HTMLSpanElement>(null),
    engine = useRef<Engine | null>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const [note, show] = useState(""),
    [status, set] = useState("loading");
  const view = places[room];
  const activeTask = !!children;
  const entry = useRef(tour ? 0 : 1);
  const dispatch = useRef<(key: string) => void>(() => {});
  const draw = useRef<(now?: number) => void>(() => {});
  function action(key: string) {
    panel.current?.close();
    if (key === "pubmaxxing")
      window.open("https://pubmaxxing.com", "_blank", "noopener,noreferrer");
    else if (key.startsWith("song:")) radio(Number(key.slice(5)));
    else if (key === "spotify") radio(0);
    else if (key === "evie") ask();
    else if (key === "exit") {
      if (tour)
        document
          .getElementById(
            "to-" +
              (room === "pub"
                ? "os"
                : room === "os"
                  ? "projects"
                  : "contributions"),
          )
          ?.scrollIntoView({ behavior: paused ? "instant" : "smooth" });
      else travel("/#to-" + (room === "after-hours" ? "contributions" : room));
    } else if (key === "reset") engine.current?.reset();
    else if (key.startsWith("/")) {
      visit(view.title);
      travel(key);
    } else {
      show(key);
      panel.current?.showModal();
    }
  }
  useEffect(() => {
    if (room !== "os") return;
    const toggle = (e: KeyboardEvent) => {
      if (
        !(e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) ||
        canvas.current?.closest(".stop[inert]")
      )
        return;
      if (panel.current?.open) {
        e.preventDefault();
        panel.current.close();
        return;
      }
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault();
      dispatch.current("guide");
    };
    window.addEventListener("keydown", toggle);
    return () => window.removeEventListener("keydown", toggle);
  }, [room]);
  useEffect(() => {
    dispatch.current = action;
    draw.current = (now) =>
      engine.current?.update(
        entry.current,
        paused || activeTask,
        wire,
        interior,
        now,
      );
    draw.current();
  });
  useEffect(() => {
    const el = canvas.current!,
      host = el.parentElement!;
    let disposed = false,
      started = false;
    function fail() {
      if (!disposed) set("offline");
    }
    async function load() {
      if (started) return;
      started = true;
      window.removeEventListener("scroll", noteScroll);
      try {
        const mod = await import("@/lib/rooms/walk");
        if (disposed) return;
        engine.current = mod.buildRoom(
          el,
          room,
          tour,
          tip.current!,
          (key) => dispatch.current(key),
          fail,
          listen,
        );
        set("ready");
        draw.current();
      } catch (error) {
        console.warn("This room needs WebGL 2.", error);
        fail();
      }
    }
    const update = (event?: Event) => {
      entry.current = tour ? Number(host.dataset.entry || 0) : 1;
      if (entry.current > 0) void load();
      draw.current(event instanceof CustomEvent ? event.detail : undefined);
    };
    host.addEventListener("crossing", update);
    // Keep the first gesture free of shader setup. Warm each room after
    // a short pause, with a deadline for long continuous swipes. Crossing
    // the doorway always loads it immediately, including on deep links.
    const deadline = performance.now() + (room === "pub" ? 480 : 960);
    let lastScroll = -Infinity,
      timer: number | undefined,
      idle: number | undefined;
    const noteScroll = () => {
      lastScroll = performance.now();
    };
    const prepare = () => {
      if (disposed || started) return;
      const now = performance.now();
      const quietIn = Math.min(deadline - now, lastScroll + 135 - now);
      if (quietIn > 0) {
        timer = window.setTimeout(prepare, quietIn);
        return;
      }
      void load();
    };
    const warm = () => {
      if (disposed || started) return;
      if (typeof window.requestIdleCallback === "function") {
        idle = window.requestIdleCallback(prepare, { timeout: 180 });
      } else prepare();
    };
    update();
    if (tour && !started && !compactDevice()) {
      window.addEventListener("scroll", noteScroll, { passive: true });
      timer = window.setTimeout(warm, room === "pub" ? 205 : 570);
    }
    return () => {
      disposed = true;
      window.removeEventListener("scroll", noteScroll);
      window.clearTimeout(timer);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      host.removeEventListener("crossing", update);
      engine.current?.dispose();
      engine.current = null;
      window.dispatchEvent(new Event("voyage"));
    };
  }, [room, tour, listen]);
  useEffect(() => {
    if (!activeTask) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]"))
        window.history.replaceState(null, "", "/" + room);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [activeTask, room]);
  const Head = tour ? "h2" : "h1";
  const Title = tour ? "section" : "main";
  return (
    <Title
      className="walkspace"
      data-task={activeTask}
      data-ready={status === "ready"}
      data-room-id={room}
      data-race={room === "after-hours" && !!news}
      data-tour-stop={tour}
      id={tour ? undefined : "main-content"}
    >
      <canvas
        className="walk"
        inert={activeTask}
        aria-label={
          view.title +
          " interactive 3D room. Drag to look. Tap the floor or use WASD to move."
        }
        tabIndex={0}
        ref={canvas}
      />
      <span className="hover-note" ref={tip} hidden />
      <div className="space-caption">
        <Head>
          {room === "pub" ? (
            <a
              href="https://pubmaxxing.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              {view.title} <span>↗</span>
            </a>
          ) : tour ? (
            <Passage href={"/" + room}>
              {view.title} <span>↗</span>
            </Passage>
          ) : (
            view.title
          )}
        </Head>
        <p>
          {room === "pub" || room === "os"
            ? view.hint
            : status === "offline"
              ? "3D unavailable. Use the room guide."
              : status === "loading"
                ? "Opening the door…"
                : view.hint + " · Drag to look around"}
        </p>
        {room === "pub" && news && (
          <small className={status === "offline" ? "room-news" : "sr-only"}>
            Listed pints · {news.split("\n").join(". ")}
          </small>
        )}
        {room !== "pub" && news && (
          <small className="room-news">
            {room === "os" ? "GitHub" : "Race weekend"} · {news}
          </small>
        )}
      </div>
      {!activeTask && room !== "pub" && (
        <button
          className="room-help"
          aria-label={room === "os" ? "Search Karan OS" : "Room guide"}
          onClick={() => action("guide")}
        >
          {room === "os" ? (
            <>
              Search <span className="key-hint">⌘ K</span>
            </>
          ) : (
            <>
              Room guide <span>＋</span>
            </>
          )}
        </button>
      )}
      {activeTask && (
        <div
          className="activity"
          onClick={(e) => {
            if (e.currentTarget === e.target)
              window.history.replaceState(null, "", "/" + room);
          }}
        >
          <div
            className={
              "world activity-inner " +
              (room === "pub" ? "arms" : room === "os" ? "os" : "after")
            }
          >
            <button
              className="leave-task"
              onClick={() => window.history.replaceState(null, "", "/" + room)}
              aria-label="Close activity"
            >
              ×
            </button>
            {children}
          </div>
        </div>
      )}
      <dialog
        className={
          "room-sheet" +
          (room === "os" && note === "guide" ? " finder-shell" : "")
        }
        aria-label={
          room === "os" && note === "guide"
            ? "Karan OS search"
            : note === "models"
              ? "Local models"
              : view.title
        }
        ref={panel}
        onClose={(e) => {
          if (!e.currentTarget.open) show("");
        }}
        onClick={(e) => {
          if (e.target === panel.current) panel.current.close();
        }}
      >
        <div>
          <form method="dialog">
            <button aria-label="Close guide">×</button>
          </form>
          {note === "models" ? (
            <div className="models">
              <small>MacBook Pro　/　4 × NVIDIA DGX Spark</small>
              <h2>Local models</h2>
              <p>What I’ve got in LM Studio on my Mac.</p>
              {["Qwen 4 · 35B A3B", "Qwen 3.8 · 27B", "Gemma 4 · E4B"].map(
                (model) => (
                  <div key={model}>{model}</div>
                ),
              )}
            </div>
          ) : note === "guide" && room === "os" ? (
            <Finder run={action} />
          ) : note === "lewis" ? (
            <>
              <small>44　/　FORMULA 1</small>
              <h2>Lewis Hamilton</h2>
              <p>
                I met Lewis Hamilton in October 2023. My post that day started
                with “I FINALLY MET LEWIS HAMILTON!!”
              </p>
              <a
                href="https://x.com/karansznx/status/1716540745442558021"
                target="_blank"
                rel="noreferrer"
              >
                Read my post ↗
              </a>
              <button onClick={() => action("/after-hours?mode=garage")}>
                Try the pit wall →
              </button>
            </>
          ) : note.startsWith("fan") ? (
            <>
              <small>STUDIO PRINTS　/　0{Number(note.slice(3)) + 1}</small>
              <h2>{fans[Number(note.slice(3))][0]}</h2>
              <StudioArt index={Number(note.slice(3))} />
              <button
                className="next-print"
                onClick={() => show("fan" + ((Number(note.slice(3)) + 1) % 3))}
              >
                Next print →
              </button>
              <a
                href={"https://x.com/" + fans[Number(note.slice(3))][1]}
                rel="noreferrer"
                target="_blank"
              >
                {note === "fan2"
                  ? "NVIDIA on X"
                  : "@" + fans[Number(note.slice(3))][1]}{" "}
                ↗
              </a>
            </>
          ) : (
            <>
              <small>ROOM GUIDE</small>
              <h2>{view.title}</h2>
              {status !== "offline" && (
                <p>
                  Drag to look around. Tap the floor to walk or use W A S D.
                  Select an object to use it. Press E to use the object straight
                  ahead. Press R to reset your view.
                </p>
              )}
              <div className="room-index">
                {view.items.map(([label, key]) => (
                  <button key={key} onClick={() => action(key)}>
                    {label} ↗
                  </button>
                ))}
              </div>
              {status !== "offline" && (
                <button onClick={() => action("reset")}>Reset view</button>
              )}
            </>
          )}
        </div>
      </dialog>
    </Title>
  );
}
