"use client";
import { activity } from "@/data/studio";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useWorld } from "@/components/world/World";
import snapshot from "@/data/repositories.json";
import { site } from "@/lib/site";
import { remember } from "@/components/Contact";
import { useStations } from "@/components/world/useStations";
const lines = [
  [
    "Agents",
    "#bc9dff",
    "Evie",
    "kstack",
    "firstmate",
    "fleet-deck",
    "WorldKnowledge",
  ],
  [
    "Data",
    "#83c8ff",
    "Azure-Databricks-Project",
    "dbt-project",
    "pubmaxxing",
    "Kafka-Real-Time-Stock-Market-Project",
    "TaskDE",
  ],
  [
    "Products",
    "#ffc466",
    "Evie",
    "pubmaxx-webmcp",
    "pubmaxxing",
    "karan-site",
    "Momentum",
  ],
  [
    "Open source",
    "#83e8ba",
    "kstack",
    "firstmate",
    "no-mistakes",
    "grok-ship",
    "mac-studio-setup",
  ],
  [
    "Experiments",
    "#ff7f82",
    "Cut36",
    "room-miner",
    "AgentMarxet",
    "agent-reel",
    "WorldKnowledge",
  ],
];
export function ArchiveMap() {
  const repos = useStations();
  const [since, compare] = useState(0);
  useEffect(() => {
    if (repos === snapshot) return;
    const clear = () => compare(0);
    const id = requestAnimationFrame(() => {
      try {
        compare(Number(localStorage.getItem("szn:underground")) || 0);
        localStorage.setItem("szn:underground", String(Date.now()));
      } catch {}
    });
    window.addEventListener("clear-trail", clear);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("clear-trail", clear);
    };
  }, [repos]);
  const changes = repos.filter(
    (r) => !r.fork && r.pushed && Date.parse(r.pushed) > since,
  );
  const network = [
    [
      "Riverside",
      "#f6a06e",
      ...repos
        .filter((r) => !r.fork)
        .slice(0, 6)
        .map((r) => r.name),
    ],
    ...lines,
  ];
  const [pick, select] = useState("Evie");
  const [search, query] = useState("");
  const results = repos.filter((r) =>
    r.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const repo = repos.find((r) => r.name === pick) ?? repos[0];
  return (
    <div className="transit">
      <div className="section-row">
        <h2>GitHub Underground</h2>
        <Link className="textlink" href={site.github + "?tab=repositories"}>
          All {repos.length} repositories ↗
        </Link>
      </div>
      <p>
        {since && changes.length
          ? changes.length +
            (changes.length === 1 ? " project updated" : " projects updated") +
            " since your last visit. "
          : ""}
        Riverside shows my six latest projects by the London Eye.
      </p>
      <input
        className="field"
        aria-label="Find a station"
        placeholder="Find any public repository"
        value={search}
        onChange={(e) => query(e.target.value)}
      />
      {search.trim() ? (
        <div className="station-results">
          {results.length ? (
            results.map((r) => (
              <button
                className="chip"
                key={r.name}
                aria-pressed={r.name === pick}
                onClick={() => {
                  select(r.name);
                  remember(r.name);
                }}
              >
                {r.name} {r.fork ? "· Fork" : ""}
              </button>
            ))
          ) : (
            <p>No matching repository.</p>
          )}
        </div>
      ) : (
        <div className="tracks">
          {network.map(([area, c, ...names]) => (
            <div
              key={area}
              style={
                { "--route": c, "--count": names.length } as React.CSSProperties
              }
            >
              <b>{area}</b>
              {names
                .filter((name) => repos.some((r) => r.name === name))
                .map((name) => (
                  <button
                    key={name}
                    onClick={() => {
                      select(name);
                      remember(name);
                    }}
                    aria-pressed={name === repo.name}
                  >
                    <i
                      className={
                        network.filter((l) => l.includes(name)).length > 1
                          ? "junction"
                          : ""
                      }
                    />
                    {name
                      .replace(
                        "Kafka-Real-Time-Stock-Market-Project",
                        "Kafka stocks",
                      )
                      .replace("Azure-Databricks-Project", "Azure")
                      .replace("mac-studio-setup", "Mac Studio")}
                  </button>
                ))}
            </div>
          ))}
        </div>
      )}
      <div className="route-link">
        <div>
          <strong>{repo.name}</strong>
          <br />
          <small>
            {repo.language || "Repository"} · {repo.year}{" "}
            {repo.fork ? "· Fork" : ""}
          </small>
        </div>
        <a
          className="chip"
          href={site.github + "/" + repo.name}
          target="_blank"
          rel="noreferrer"
        >
          GitHub ↗
        </a>
      </div>
    </div>
  );
}
const topics = [
  [
    "First principles",
    "Where can four people get a drink? Start with what each person can spend. That question led to a budget glass in Pubmaxxing.",
    "/pub",
  ],
  [
    "Incentives",
    "Teams respond to the numbers they can see. A metric definition changes decisions far beyond the dashboard.",
    "/writing/data-platforms-as-incentive-systems",
  ],
  [
    "Trust",
    "A price without a source or date is hard to trust. A margin without shared definitions has the same problem.",
    "/writing/governed-metric-layer",
  ],
  [
    "Agents",
    "A model needs the right context to do useful work. I use the same three short guides across my coding agents.",
    "/about",
  ],
  [
    "Memory",
    "What should a voice companion remember after a conversation? Evie explores that question on the Mac.",
    "https://github.com/karanmrn/Evie",
  ],
  [
    "Knowledge",
    "WorldKnowledge connects ideas in AI, computing and mathematics to their sources.",
    "https://github.com/karanmrn/WorldKnowledge",
  ],
];
export function Network() {
  const [active, choose] = useState(0);
  const [name, text, url] = topics[active];
  return (
    <div className="split thought">
      <div className="constellation">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {topics.map(([k], i) => (
            <line
              key={k}
              x1={50 + Math.sin((active * Math.PI) / 3) * 36}
              y1={50 - Math.cos((active * Math.PI) / 3) * 36}
              x2={50 + Math.sin((i * Math.PI) / 3) * 36}
              y2={50 - Math.cos((i * Math.PI) / 3) * 36}
              stroke="currentColor"
              strokeWidth=".3"
            />
          ))}
        </svg>
        {topics.map(([t], i) => (
          <button
            className="chip"
            style={{
              left: 50 + Math.sin((i * Math.PI) / 3) * 36 + "%",
              top: 50 - Math.cos((i * Math.PI) / 3) * 36 + "%",
            }}
            key={t}
            onClick={() => choose(i)}
            aria-pressed={active === i}
          >
            {t}
          </button>
        ))}
      </div>
      <div key={active} className="story">
        <small className="micro">Connected ideas / 0{active + 1}</small>
        <h2>{name}</h2>
        <p>{text}</p>
        <Link href={url} className="textlink">
          Follow this idea ↗
        </Link>
      </div>
    </div>
  );
}
export function Fingerprint() {
  const [year, setYear] = useState(2026),
    [yaw, turn] = useState(0);
  const { paused } = useWorld(),
    node = useRef<HTMLCanvasElement>(null);
  const group = snapshot.filter((r) => r.year <= year);
  const commits = activity[year - 2018];
  useEffect(() => {
    const canvas = node.current!,
      ctx = canvas.getContext("2d")!;
    const spin = performance.now();
    const count = snapshot.filter((r) => r.year <= year);
    let raf = 0,
      last = 0;
    const draw = (t: number) => {
      if (!paused) raf = requestAnimationFrame(draw);
      if (last && t - last < 30) return;
      last = t;
      ctx.clearRect(0, 0, 800, 800);
      const a = (t - spin) * 0.00021 + yaw;
      const size = Math.log10(commits + 2);
      const points: [number, number, number, string][] = [];
      for (let i = 0; i < count.length; i++) {
        const row = count[i],
          u = i * 2.4,
          phi = Math.acos(1 - (2 * (i + 0.5)) / count.length);
        const col =
          row.language === "Python"
            ? "#ffbc73"
            : row.language === "TypeScript"
              ? "#b497ff"
              : row.fork
                ? "#639fff"
                : "#92f5ca";
        let prev: [number, number] | null = null;
        for (let k = 0; k < 23; k++) {
          const f = k / 22,
            theta = u + a + f * 0.66;
          const radius = 68 + f * (115 + size * 22 + 42 * Math.sin(u * 6));
          const x = Math.sin(phi) * Math.cos(theta) * radius,
            y = Math.cos(phi) * radius,
            z = Math.sin(phi) * Math.sin(theta) * radius;
          const by = y * 0.91 - z * 0.415,
            d = z * 0.91 + y * 0.415;
          const p = 830 / (840 - d),
            px = 400 + x * p,
            py = 400 + by * p;
          if (prev) {
            ctx.beginPath();
            ctx.moveTo(...prev);
            ctx.lineTo(px, py);
            ctx.strokeStyle = col;
            ctx.globalAlpha = 0.16 * p;
            ctx.lineWidth = 1.35;
            ctx.stroke();
          }
          prev = [px, py];
          points.push([px, py, p * (k === 22 ? 4.1 : 1.2), col]);
        }
      }
      for (const [x, y, r, col] of points) {
        ctx.globalAlpha = Math.min(1, r * 0.47);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    draw(spin);
    return () => cancelAnimationFrame(raf);
  }, [commits, paused, year, yaw]);
  return (
    <div className="split thought">
      <canvas
        tabIndex={0}
        aria-label="GitHub activity sculpture. Drag or use arrow keys to rotate."
        ref={node}
        width={800}
        height={800}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            turn((a) => a + e.movementX * 0.01);
        }}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow"))
            turn((v) => v + (e.key === "ArrowRight" ? 0.3 : -0.3));
        }}
      />
      <div className="story">
        <small className="micro">GitHub / 13 December 2026</small>
        <h2>{year}</h2>
        <p>
          {commits.toLocaleString("en-GB")} commit contributions this year.{" "}
          {group.length} public repositories created by then, including forks in
          this snapshot.
        </p>
        <input
          aria-label="Activity year"
          type="range"
          min="2020"
          max="2026"
          value={year}
          onChange={(e) => setYear(+e.target.value)}
        />
        <p>
          Each branch represents a repository. Its reach follows annual commits
          on a log scale.
        </p>
        <small>
          Amber · Python　 Violet · TypeScript
          <br />
          Other languages · blue forks, mint non-forks
        </small>
      </div>
    </div>
  );
}
