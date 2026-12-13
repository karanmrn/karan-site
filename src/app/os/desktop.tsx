"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useWorld } from "@/components/world/World";
import { Lab } from "./lab";
import { Network, ArchiveMap, Fingerprint } from "./maps";
import { Desk } from "./desk";

const apps = [
  ["desk", "Studio", "M3 4h18v13H3zM8 21h8M12 17v4"],
  ["lab", "Agent lab", "M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8"],
  ["terminal", "Terminal", "M4 5l7 7-7 7M13 19h7"],
  [
    "map",
    "Underground",
    "M3 10h18v4H3zM5 10a7 7 0 0 1 14 0M5 14a7 7 0 0 0 14 0",
  ],
  [
    "graph",
    "Thinking room",
    "M5 10a3 3 0 1 1 0 6 3 3 0 1 1 0-6M17 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6M17 15a3 3 0 1 1 0 6 3 3 0 1 1 0-6M8 12l6-5M8 14l6 3",
  ],
  [
    "print",
    "Fingerprint",
    "M3 12a9 9 0 0 1 18 0M6 17q1-12 7-10t5 11M9 21q1-12 4-10t0 10",
  ],
  ["replay", "Replay", "M6 4v16l14-8z"],
  ["museum", "Failures", "M3 7l9-5 9 5H3zM5 11v7m5-7v7m4-7v7m5-7v7M3 21h18"],
];
type Launch = (app: string) => void;
export function Desktop() {
  const params = useSearchParams();
  const app = apps.find((a) => a[0] === params.get("app")) || apps[0];
  const { ask, wire, scan, visit } = useWorld();
  const [pos, set] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  function launch(id: string) {
    window.history.pushState(null, "", "/os?app=" + id);
    set({ x: 0, y: 0 });
    visit(apps.find((item) => item[0] === id)?.[1] || "Studio");
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.key === "Escape" &&
        !document.querySelector("dialog[open]") &&
        app[0] !== "desk"
      )
        window.history.replaceState(null, "", "/os");
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [app]);
  return (
    <main className="frame world os" id="main-content">
      <div className="os-top">
        <h1>
          Karan OS<span>.</span>
        </h1>
        <span className="micro">Mac Studio / London</span>
        <button
          className="chip"
          aria-pressed={wire}
          onClick={() => scan(!wire)}
        >
          X-ray · X
        </button>
      </div>
      <nav className="dock" aria-label="Karan OS apps">
        {apps.map(([id, name, icon]) => (
          <button
            key={id}
            aria-pressed={id === app[0]}
            onClick={() => launch(id)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.6"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path d={icon} />
            </svg>
            {name}
          </button>
        ))}
      </nav>
      {app[0] === "desk" ? (
        <Desk launch={launch} ask={ask} />
      ) : (
        <section
          className="window"
          key={app[0]}
          style={
            {
              "--dx": pos.x + "px",
              "--dy": pos.y + "px",
            } as React.CSSProperties
          }
        >
          <div
            className="window-title"
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              set({
                x: Math.max(-90, Math.min(90, e.clientX - drag.current.x)),
                y: Math.max(-95, Math.min(90, e.clientY - drag.current.y)),
              });
            }}
            onLostPointerCapture={() => (drag.current = null)}
          >
            <button onClick={() => launch("desk")} aria-label="Close window">
              ×
            </button>
            <button
              onClick={() => set({ x: 0, y: 0 })}
              aria-label="Centre window"
            >
              ◇
            </button>
            <span>{app[1]}</span>
            <small>K / OS</small>
          </div>
          <div className="inside">
            {app[0] === "lab" ? (
              <Lab />
            ) : app[0] === "map" ? (
              <ArchiveMap />
            ) : app[0] === "graph" ? (
              <Network />
            ) : app[0] === "print" ? (
              <Fingerprint />
            ) : app[0] === "replay" ? (
              <Replay />
            ) : app[0] === "museum" ? (
              <Museum />
            ) : (
              <Terminal launch={launch} />
            )}
          </div>
        </section>
      )}
    </main>
  );
}
function Terminal({ launch }: { launch: Launch }) {
  const [commands, run] = useState([
    "karan@studio ~ % help",
    "Open an app by name: lab, map, graph, print, replay, museum, desk.",
    "Try whoami, ls, firstmate, night, clear or type a project name.",
  ]);
  const [q, set] = useState("");
  const [link, open] = useState("");
  return (
    <div className="console">
      <pre>{commands.join("\n")}</pre>
      {link && <Link href={link}>Open {link} ↗</Link>}
      <form
        className="entry-field"
        onSubmit={(e) => {
          e.preventDefault();
          const cmd = q.toLowerCase().trim();
          set("");
          open("");
          if (apps.some((a) => a[0] === cmd)) {
            launch(cmd);
            return;
          }
          if (cmd === "clear") {
            run([]);
            return;
          }
          const links: Record<string, string> = {
            night: "/after-hours?mode=midnight",
            pubmaxx: "/pub",
            evie: "/projects",
            kstack: "/projects",
            spotify: "/after-hours",
            firstmate: "https://github.com/kunchenguid/firstmate/pull/8217",
          };
          const output: Record<string, string> = {
            whoami: "Karan Manoharan · Senior AI Engineer / PubMaxx founder",
            ls: "PubMaxx   Evie   kstack   Firstmate   Spotify",
            help: "lab  map  graph  print  replay  museum  desk  ls  whoami  firstmate  night  clear",
          };
          if (Object.hasOwn(links, cmd)) open(links[cmd]);
          run(
            [
              ...commands,
              "karan@studio ~ % " + q,
              Object.hasOwn(output, cmd)
                ? output[cmd]
                : Object.hasOwn(links, cmd)
                  ? "Link ready ↓"
                  : "Unknown command. Type help.",
            ].slice(-13),
          );
        }}
      >
        <span>❯</span>
        <input
          autoComplete="off"
          aria-label="Terminal command"
          value={q}
          onChange={(e) => set(e.target.value)}
          placeholder="help"
        />
        <button>Run</button>
      </form>
      <small>Portfolio simulation · No shell commands run on this Mac.</small>
    </div>
  );
}
const setbacks = [
  [
    "One test, two Macs",
    "Firstmate",
    "The same process tests behaved differently under different parent processes. Inherited environment settings interfered with the result.",
    "I isolated those settings and improved the macOS tests. The upstream project merged the change.",
    "https://github.com/kunchenguid/firstmate/pull/8217",
  ],
  [
    "Five spreadsheets, five answers",
    "Pets Choice",
    "Sales and finance had conflicting definitions of contribution margin. A polished dashboard would still have given them conflicting answers.",
    "I put the shared definitions into one dbt layer that Power BI and Snowflake could both use.",
    "/projects/semantic-metrics-unit-economics-layer",
  ],
  [
    "Missing evidence",
    "This website",
    "Three images in the Snowflake case study returned 404. A page could load successfully while its evidence disappeared.",
    "I removed the broken embeds, kept the architecture diagram and checked image requests alongside page status.",
    "/projects/snowflake-iceberg-lakehouse-platform",
  ],
];
function Museum() {
  const [i, set] = useState(0),
    row = setbacks[i];
  return (
    <div className="split">
      <div className="list">
        {setbacks.map(([title, where], j) => (
          <button key={title} aria-pressed={i === j} onClick={() => set(j)}>
            <small>{where}</small>
            {title}
          </button>
        ))}
      </div>
      <section key={i} className="story">
        <small className="micro">Failure museum / 0{i + 1}</small>
        <h2>{row[0]}</h2>
        <p>{row[2]}</p>
        <h3>What changed</h3>
        <p>{row[3]}</p>
        <Link className="textlink" href={row[4]}>
          Read the evidence ↗
        </Link>
      </section>
    </div>
  );
}

const playback = [
  [
    "Reproduce",
    "A macOS process test runs inside another harness. The parent passes along an environment marker. The test gets a different result.",
  ],
  [
    "Isolate",
    "Separate the test’s environment from its parent. Keep a case where a marker exists without the expected ancestor.",
  ],
  [
    "Review",
    "Check that the process tests still detect an untrusted marker and that the harness runs under macOS.",
  ],
  [
    "Merge",
    "The Firstmate project merged Karan’s test portability and isolation changes in pull request #8217.",
  ],
];
function Replay() {
  const [i, jump] = useState(0);
  return (
    <div className="split">
      <div className="list">
        {playback.map(([t], j) => (
          <button key={t} aria-pressed={j === i} onClick={() => jump(j)}>
            0{j + 1}　{t}
          </button>
        ))}
      </div>
      <div className="story" key={i}>
        <small className="micro">Firstmate / Reconstructed walkthrough</small>
        <h2>{playback[i][0]}</h2>
        <p>{playback[i][1]}</p>
        <progress aria-label="Replay progress" value={i + 1} max="4" />
        <div className="options">
          <button className="chip" onClick={() => jump((i + 1) % 4)}>
            {i === 3 ? "Replay" : "Next step →"}
          </button>
          <a
            href="https://github.com/kunchenguid/firstmate/pull/8217"
            target="_blank"
            rel="noreferrer"
            className="textlink"
          >
            Read the merged change ↗
          </a>
        </div>
      </div>
    </div>
  );
}
