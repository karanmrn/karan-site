"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useWorld } from "@/components/world/World";
import { apps } from "@/data/studio";
import { Lab, usePrototype } from "./lab";
import { Network, ArchiveMap, Fingerprint } from "./maps";
import { Walk } from "@/components/world/Walk";

type Launch = (app: string) => void;
export function Desktop() {
  const params = useSearchParams();
  const prototype = usePrototype();
  const app = apps.find((a) => a[0] === params.get("app")) || apps[0];
  const { visit } = useWorld();
  const [pos, set] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  function launch(id: string) {
    window.history.pushState(null, "", "/os?app=" + id);
    set({ x: 0, y: 0 });
    visit(apps.find((item) => item[0] === id)?.[1] || "Studio");
  }
  if (app[0] === "desk") return <Walk room="os" />;
  return (
    <Walk room="os">
      <details className="switch" key={app[0] + "-menu"}>
        <summary>Apps</summary>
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
      </details>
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
            <Lab prototype={prototype} />
          ) : app[0] === "map" ? (
            <ArchiveMap />
          ) : app[0] === "graph" ? (
            <Network />
          ) : app[0] === "print" ? (
            <Fingerprint />
          ) : (
            <Terminal launch={launch} />
          )}
        </div>
      </section>
    </Walk>
  );
}
function Terminal({ launch }: { launch: Launch }) {
  const [commands, run] = useState([
    "karan@studio ~ % help",
    "Apps: lab, map, graph, print, desk.",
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
            projects: "/projects",
            night: "/after-hours?mode=garage",
            pubmaxxing: "/pub",
            evie: "/projects#evie",
            kstack: "/projects#kstack",
            "box box": "/after-hours?mode=garage",
            "44": "/x",
            "side b": "/seasons#8",
            "cd ..": "/",
            pint: "/pub",
            spotify: "/after-hours?mode=radio",
            firstmate: "https://github.com/kunchenguid/firstmate/pull/8217",
          };
          const output: Record<string, string> = {
            whoami: "Karan Manoharan · Senior AI Engineer / Pubmaxxing founder",
            "nvidia-smi":
              "Studio inventory · 4 × NVIDIA DGX Spark. Try models.",
            models: "LM Studio on Mac · Qwen 4, Qwen 3.8, Gemma 4",
            pwd: "London / The Shard / Karan OS",
            ls: "Pubmaxxing   Evie   kstack   Firstmate   Spotify",
            help: "lab  map  graph  print  desk  projects  models  ls  whoami  firstmate  night  clear",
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
