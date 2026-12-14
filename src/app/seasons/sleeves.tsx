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
