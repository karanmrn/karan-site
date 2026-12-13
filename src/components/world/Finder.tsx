"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { posts } from "@/data/press";
import { apps } from "@/data/studio";
import { Artwork } from "../Showcase";
import { featured } from "@/data/featured";
import { music } from "@/data/music";
import { chapters } from "@/data/chapters";
import { companySystems } from "@/data/work";
import repos from "@/data/repositories.json";
import { site } from "@/lib/site";
import { Cover } from "./Cover";
import { useWorld } from "./World";

type Entry = {
  label: string;
  kind: string;
  detail: string;
  action: string;
  hint?: string;
  aliases?: string[];
  cover?: number;
};
const actions: Entry[] = [
  {
    label: "Agent lab",
    kind: "App",
    action: "/os?app=lab",
    hint: "idea prototype create build poll checklist",
    detail: "Describe an idea and try a working poll, list or checklist.",
  },
  {
    label: "GitHub Underground",
    kind: "App",
    action: "/os?app=map",
    hint: "projects map repository code",
    detail:
      "Follow a line through my projects or look up any of the " +
      repos.length +
      " public repositories in this snapshot.",
  },
  {
    label: "Replay a fix",
    kind: "App",
    action: "/os?app=replay",
    hint: "firstmate tests mac engineering",
    detail:
      "The same test passed on one Mac and failed on the other. Follow the investigation.",
  },
  {
    label: "Terminal",
    kind: "App",
    action: "/os?app=terminal",
    hint: "command line shell cli",
    detail:
      "Explore the site from a simulated command line. Try ls or type night.",
  },
  {
    label: "Fingerprint",
    kind: "App",
    action: "/os?app=print",
    hint: "3d git commits contributions",
    detail:
      "Turn my GitHub activity into a sculpture. Drag to rotate it or travel back a year.",
  },
  {
    label: "Thinking room",
    kind: "App",
    action: "/os?app=graph",
    hint: "ideas graph notes",
    detail: "Explore the links between my ideas, products and writing.",
  },
  {
    label: "Failures",
    kind: "App",
    action: "/os?app=museum",
    hint: "engineering mistakes bugs",
    detail: "What broke, what I changed and what you can check for yourself.",
  },
  {
    label: "Studio prints",
    kind: "Collection",
    action: "fan0",
    hint: "sam altman elon musk jensen huang",
    detail: "Three prints from the left wall of the studio.",
  },
  {
    label: "Ask Evie",
    kind: "Guide",
    action: "evie",
    hint: "question assistant",
    detail: "Ask about my career, projects or how I built PubMaxx.",
  },
];
const other: Entry[] = [
  ...featured.map((item, i) => ({
    label: item.name,
    kind: "Project",
    detail: item.summary,
    action: ["/pub", "evie", "/projects"][i],
  })),
  {
    label: "Projects",
    kind: "Index",
    action: "/projects",
    detail: "Browse the products and data projects I’ve worked on.",
  },
  {
    label: "Experience",
    kind: "Career",
    action: "/resume",
    hint: "cv résumé resume work jobs",
    detail: "Read my work history and the decisions behind each project.",
  },
  {
    label: "Seasons",
    kind: "Career",
    action: "/seasons",
    detail: "My life in record sleeves.",
  },
  ...chapters.map((c, i) => ({
    label: c.name,
    kind: "Season",
    detail: c.story,
    action: "/seasons#" + (i + 1),
    cover: i,
  })),
  ...companySystems.map((c, i) => ({
    label: c.company,
    kind: "Job",
    detail: c.role + " · " + c.dates,
    action: "/resume#floor-" + (4 - i),
    hint: c.location + " " + c.tags.join(" "),
  })),
  {
    label: "X",
    kind: "Archive",
    action: "/x",
    aliases: ["twitter", "tweets", "memes", "replies"],
    detail: "My posts and replies, including two very different takes on 2020.",
  },
  {
    label: "Karan Radio",
    kind: "Music",
    action: "/after-hours?mode=radio",
    hint: "spotify songs favourites music",
    detail: "A few tracks from my Spotify library.",
  },
  ...music.map((m, i) => ({
    label: m.name,
    kind: i ? "Track" : "Playlist",
    detail: m.artist,
    action: "song:" + i,
    hint: "spotify music " + m.artist,
  })),
  {
    label: "Pit wall",
    kind: "Game",
    action: "/after-hours?mode=garage",
    hint: "game f1 race lewis hamilton formula 1",
    detail: "Choose when to switch tyres during a wet race.",
  },
  {
    label: "Free throws",
    kind: "Game",
    action: "/after-hours?mode=court",
    hint: "game basketball",
    detail: "Line up a shot and try for a streak.",
  },
  {
    label: "£12 challenge",
    kind: "Game",
    action: "/pub?tap=2",
    hint: "game pubmaxx beer hackney",
    detail: "Find a round for four in Hackney.",
  },
  {
    label: "Writing",
    kind: "Index",
    action: "/writing",
    detail: "My notes on data, decisions and AI.",
  },
  {
    label: "Reset view",
    kind: "Studio",
    action: "reset",
    hint: "help walk look camera",
    detail: "Return to the starting view of the desk.",
  },
  ...posts,
  ...repos.map((r) => ({
    label: r.name,
    kind: "Repository",
    action: site.github + "/" + r.name,
    detail: [r.language, r.year, r.fork ? "Fork" : "GitHub"]
      .filter(Boolean)
      .join(" · "),
  })),
];
const entries = [...actions, ...other];
function find(text: string) {
  const q = text.toLowerCase().trim();
  if (!q) return actions;
  return entries
    .map((row) => {
      const name = row.label.toLowerCase();
      const haystack = [name, row.kind, row.hint, row.aliases, row.detail]
        .join(" ")
        .toLowerCase();
      const rank =
        name === q || row.aliases?.includes(q)
          ? 0
          : name.startsWith(q)
            ? 1
            : name.includes(q)
              ? 2
              : q.split(/\s+/).every((t) => haystack.includes(t))
                ? 3
                : 4;
      return { row, rank };
    })
    .filter((r) => r.rank < 4)
    .sort((a, b) => a.rank - b.rank)
    .map((r) => r.row);
}
function SymbolFor({ row }: { row: Entry }) {
  const icon =
    apps.find(([id]) => row.action === "/os?app=" + id)?.[2] ||
    (row.action === "fan0"
      ? "M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4"
      : "M4 4h16v13H9l-5 4zM8 9h8M8 13h5");
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      width="20"
      height="20"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icon} />
    </svg>
  );
}
function Preview({ row }: { row: Entry }) {
  const n = row.label;
  if (row.cover !== undefined) return <Cover index={row.cover} />;
  if (row.kind === "Project" || n === "Ask Evie")
    return <Artwork name={n === "Ask Evie" ? "Evie" : n} />;
  if (row.kind === "Track" || row.kind === "Music" || row.kind === "Playlist")
    return <i className="finder-disc" />;
  if (row.kind === "X post" || n === "X")
    return (
      <div className="news-art">
        The Evening SZN<span>@karansznx</span>
      </div>
    );
  if (n === "Terminal" || row.kind === "Repository")
    return (
      <div className="prompt-art">
        $ {n === "Terminal" ? "ls" : "cd " + n}
        <i>▌</i>
      </div>
    );
  const mode = row.action.includes("map")
    ? 1
    : row.action.includes("print")
      ? 2
      : 0;
  return (
    <svg viewBox="0 0 320 200" className="find-art" aria-hidden="true">
      <circle
        cx={mode === 2 ? 160 : 224}
        cy={mode === 2 ? 100 : 75}
        r="54"
        fill={mode === 2 ? "#6d5589" : "#ffab7e"}
      />
      {Array.from({ length: 30 }, (_, i) =>
        mode === 2 ? (
          <ellipse
            key={i}
            cx="160"
            cy="100"
            rx="114"
            ry={24 + i * 0.9}
            transform={"rotate(" + i * 6 + " 160 100)"}
            stroke="#ffd198"
            fill="none"
          />
        ) : (
          <path
            key={i}
            d={
              mode === 1
                ? "M-4 " + (64 + i * 4) + "h92l42 -42h53l66 66h80"
                : "M-5 " +
                  (100 + i * 4) +
                  " C95 " +
                  (-12 + i * 8) +
                  " 153 " +
                  (198 + i * 3) +
                  " 327 " +
                  (66 + i * 4)
            }
            stroke={i % 5 ? "#8ceed7" : "#fffac9"}
            fill="none"
            strokeWidth={mode === 1 ? 1.8 : 1}
          />
        ),
      )}
    </svg>
  );
}
export function Finder({ run }: { run: (action: string) => void }) {
  const [query, set] = useState(""),
    [index, select] = useState(0);
  const input = useRef<HTMLInputElement>(null),
    list = useRef<HTMLDivElement>(null);
  const { visit } = useWorld();
  const results = find(query),
    row = results[index];
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    list.current?.children[index]?.scrollIntoView({
      block: "nearest",
      behavior: "instant",
    });
  }, [index, query]);
  function open(r: Entry) {
    visit(r.label);
    if (r.action.startsWith("https:"))
      window.open(r.action, "_blank", "noopener,noreferrer");
    else run(r.action);
  }
  function keys(e: KeyboardEvent) {
    if (!row || e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      select(
        (index + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
          results.length,
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      open(row);
    }
  }
  return (
    <div className="finder" onKeyDown={keys}>
      <label className="finder-input">
        <svg
          viewBox="0 0 24 24"
          width="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
        <input
          ref={input}
          value={query}
          type="search"
          autoComplete="off"
          placeholder="Search apps, projects, songs…"
          aria-label="Search Karan OS"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls="desk-results"
          aria-activedescendant={row ? "find-" + index : undefined}
          onChange={(e) => {
            set(e.target.value);
            select(0);
            if (list.current) list.current.scrollTop = 0;
          }}
        />
      </label>
      <div className="finder-content">
        <div
          className="finder-list"
          id="desk-results"
          ref={list}
          role="listbox"
          aria-label="Results"
        >
          {results.map((r, i) => (
            <button
              type="button"
              tabIndex={-1}
              role="option"
              aria-selected={index === i}
              id={"find-" + i}
              key={r.kind + r.label}
              onPointerMove={(e) => {
                if (e.pointerType === "mouse" && (e.movementX || e.movementY))
                  select(i);
              }}
              onClick={() => open(r)}
            >
              {actions.includes(r) && <SymbolFor row={r} />}
              <span>
                {r.label}
                {(r.kind === "Track" || r.kind === "Job") && (
                  <em>{r.detail}</em>
                )}
              </span>
              <small>{r.kind}</small>
            </button>
          ))}
          {!row && (
            <p role="status">No matches. Try “music”, “data” or “game”.</p>
          )}
        </div>
        {row && (
          <div className="finder-view" key={row.action}>
            <div className="finder-visual">
              <Preview row={row} />
            </div>
            <h2>{row.label}</h2>
            <p>{row.detail}</p>
          </div>
        )}
      </div>
      <footer>
        <span>
          {repos.length} repositories · {chapters.length} seasons ·{" "}
          {music.length - 1} songs
        </span>
        <span>↑ ↓ Browse　 ↵ Open</span>
      </footer>
    </div>
  );
}
