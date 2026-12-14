"use client";
import {
  useState,
  useRef,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  type CSSProperties,
} from "react";
import { Passage as Link } from "@/components/world/Passage";
import { chapters } from "@/data/chapters";
import { turntable } from "./turntable";
import { Cover } from "@/components/world/Cover";
import { Narrate, useWorld } from "@/components/world/World";
import { Arrow } from "@/components/Contact";

// Shared grid cells reserve the tallest story at the current reading width.
// Only the active text is exposed to assistive technology.
function Lines({
  current,
  alternate,
  field,
}: {
  current: number;
  alternate: boolean;
  field: "subtitle" | "story" | "action" | "year";
}) {
  return (
    <>
      {chapters.map((item, i) => (
        <span
          key={item.name}
          data-long={
            field === "subtitle" && item.subtitle.length > 23 ? true : undefined
          }
          aria-hidden={alternate || i !== current}
        >
          {item[field]}
        </span>
      ))}
      {alternate && (
        <span aria-hidden={false}>
          {field === "subtitle"
            ? "What if?"
            : field === "year"
              ? "Imagined timeline"
              : chapters[current].alternate}
        </span>
      )}
    </>
  );
}
export function Seasons() {
  const [current, set] = useState(0),
    [alternate, flip] = useState(false);
  const shelf = useRef<HTMLDivElement>(null);
  const deck = useRef<ReturnType<typeof turntable> | null>(null);
  const selected = useRef(0);

  const { go, radio, visit, paused } = useWorld();
  const c = chapters[current],
    n = chapters.length;
  function pick(i: number) {
    const next = (i + n) % n;
    if (selected.current === next) return;
    selected.current = next;
    set(next);
    flip(false);
    visit(chapters[next].name);
    window.history.replaceState(null, "", "#" + (next + 1));
    try {
      localStorage.setItem("szn:record", chapters[next].name);
    } catch {}
    window.speechSynthesis?.cancel();
  }
  const choose = useEffectEvent(pick);
  useLayoutEffect(() => {
    const table = turntable(shelf.current!, selected.current, paused, (index) =>
      choose(index),
    );
    deck.current = table;
    return () => {
      table.dispose();
      deck.current = null;
    };
  }, [paused]);
  function change(i: number) {
    deck.current?.move(i);
    pick(i);
  }
  useEffect(() => {
    function restore(index: number) {
      selected.current = index;
      deck.current?.move(index, true);
      set(index);
    }
    const id = requestAnimationFrame(() => {
      const i = Number(location.hash.slice(1));
      if (i >= 1 && i <= n && Number.isInteger(i)) restore(i - 1);
      else
        try {
          const saved = localStorage.getItem("szn:record");
          if (saved !== null) {
            const old = Number(saved);
            const idx = Number.isInteger(old)
              ? old + Number(old >= 2)
              : chapters.findIndex(
                  (item) =>
                    item.name === (saved === "PubMaxx" ? "Pubmaxxing" : saved),
                );
            if (chapters[idx]) restore(idx);
          }
        } catch {}
    });
    return () => cancelAnimationFrame(id);
  }, [n]);
  useEffect(() => {
    go(c.location);
    return () => go(null);
  }, [go, c.location]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector("dialog[open]") || e.metaKey || e.altKey)
        return;
      if (e.key === "ArrowRight") change(selected.current + 1);
      if (e.key === "ArrowLeft") change(selected.current - 1);
    }
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
    };
  });
  return (
    <main
      className="world frame records"
      id="main-content"
      style={{ "--tone": c.tint } as CSSProperties}
    >
      <div className="record-head">
        <span className="eyebrow">Karan SZN / Personal archive</span>
        <span className="eyebrow">
          Vol. 0{current + 1} / 0{n}
        </span>
      </div>
      <div
        className="shelf"
        aria-label="Season selector"
        ref={shelf}
        role="group"
      >
        {chapters.map((it, i) => {
          const distance = ((i + Math.floor(n / 2)) % n) - Math.floor(n / 2);
          return (
            <button
              key={it.name}
              className="sleeve"
              aria-label={"Season " + (i + 1) + " " + it.name}
              aria-pressed={current === i}
              data-index={i}
              onClick={(e) => {
                if (e.detail === 0) change(i);
              }}
              tabIndex={current === i ? 0 : -1}
              style={
                {
                  "--tone": it.tint,
                  "--centre": Number(i === 0),
                  "--off": distance,
                  "--depth": Math.abs(distance),
                  zIndex: 4 - Math.abs(distance),
                  opacity: Math.abs(distance) > 2 ? 0 : 1,
                } as CSSProperties
              }
            >
              <i className="vinyl" />
              <Cover index={i} />
            </button>
          );
        })}
      </div>
      <div className="selector">
        <button
          aria-label="Previous season"
          onClick={() => change(selected.current - 1)}
        >
          ←
        </button>
        {chapters.map((item, i) => (
          <button
            className="tick"
            key={item.name}
            aria-label={"Select " + item.name}
            aria-current={i === current}
            onClick={() => change(i)}
          >
            0{i + 1}
          </button>
        ))}
        <button
          aria-label="Next season"
          onClick={() => change(selected.current + 1)}
        >
          →
        </button>
      </div>
      <section className="chapter" aria-live="polite">
        <div>
          {!alternate && current < 5 && <Postmark index={current} />}
          <span className="eyebrow season-lines">
            <Lines current={current} alternate={alternate} field="year" />
          </span>
          <h1 className="season-lines">
            <Lines current={current} alternate={alternate} field="subtitle" />
          </h1>
        </div>
        <div>
          <p className="season-lines">
            <Lines current={current} alternate={alternate} field="story" />
          </p>
          <div className="options">
            <Link className="primary-link" href={c.link}>
              <span className="season-lines">
                <Lines current={current} alternate={false} field="action" />
              </span>
              <Arrow />
            </Link>
            <button className="chip" onClick={() => radio(c.track)}>
              ♫ Soundtrack
            </button>
            <button
              className="chip"
              aria-pressed={alternate}
              onClick={() => {
                window.speechSynthesis?.cancel();
                flip(!alternate);
              }}
            >
              {alternate ? "Back to reality" : "What if?"}
            </button>
            <Narrate
              key={current + String(alternate)}
              text={alternate ? c.alternate : c.story}
            />
          </div>
        </div>
      </section>
    </main>
  );
}

// Small edition marks sit outside the moving record stack.
const marks = [
  [
    "MAA",
    "M15 50q6 -4 12 0t12 0t12 0t12 0t12 0M24 45q-5 -14 6 -20m-12 1q11 -8 19 2m-18 8q7 -13 17 -14M49 43l11 -17v17zM45 45h24",
  ],
  [
    "DEL",
    "M20 49h49M27 49V31h36v18M25 30h40v-5H25zM29 25v-5h32v5M38 49V38q7 -13 14 0v11",
  ],
  [
    "MAA",
    "M16 49h57M24 49l4 -24h11l4 24M25 25h17l-8 -8zM27 34h13M26 42h14M49 44q6 -4 12 0t12 0M53 24h14m-7 -7v14",
  ],
  [
    "CWL",
    "M18 50V27h6v5h6V22h6v6h6v-6h6v6h6v-6h6v10h6v-5h6v23zM37 50V40q8 -12 16 0v10M19 35h52",
  ],
  [
    "LON",
    "M12 49h66M14 43q9 -2 12 -13m0 19V26l4 -7 4 7v23m22 0V26l4 -7 4 7v23m0 -19q3 11 12 13M34 28h22M34 41h22M24 32h12m18 0h12",
  ],
];
function Postmark({ index }: { index: number }) {
  const [code, path] = marks[index];
  return (
    <svg className="stamp" viewBox="0 0 90 90" aria-hidden="true">
      <g stroke="currentColor" fill="none" strokeWidth="1.6">
        <circle cx="45" cy="45" r="42" strokeDasharray="3 2" />
        <circle cx="45" cy="45" r="38" />
        <path d={path} />
      </g>
      <text
        x="45"
        y="70"
        textAnchor="middle"
        fontFamily="monospace"
        fontSize="16"
        letterSpacing="3"
        fill="currentColor"
      >
        {code}
      </text>
    </svg>
  );
}
