"use client";
import { useState, useRef, useEffect, type CSSProperties } from "react";
import { Passage as Link } from "@/components/world/Passage";
import { chapters } from "@/data/chapters";
import { Cover } from "@/components/world/Cover";
import { Narrate, useWorld } from "@/components/world/World";
import { Arrow } from "@/components/Contact";

export function Seasons() {
  const [current, set] = useState(0),
    [alternate, flip] = useState(false);
  const start = useRef(0);
  const { go, radio, visit } = useWorld();
  const c = chapters[current],
    n = chapters.length;
  function pick(i: number) {
    const next = (i + n) % n;
    set(next);
    flip(false);
    visit(chapters[next].name);
    window.history.replaceState(null, "", "#" + (next + 1));
    try {
      localStorage.setItem("szn:record", chapters[next].name);
    } catch {}
    window.speechSynthesis?.cancel();
  }
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const i = Number(location.hash.slice(1));
      if (i >= 1 && i <= n && Number.isInteger(i)) set(i - 1);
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
            if (chapters[idx]) set(idx);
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
      if (e.key === "ArrowRight") pick(current + 1);
      if (e.key === "ArrowLeft") pick(current - 1);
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
        onPointerDown={(e) => {
          start.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          const dx = e.clientX - start.current;
          if (Math.abs(dx) > 32) {
            pick(current + (dx < 0 ? 1 : -1));
          } else {
            const hit = document
              .elementFromPoint(e.clientX, e.clientY)
              ?.closest("button");
            if (hit?.dataset.index) pick(Number(hit.dataset.index));
          }
        }}
      >
        {chapters.map((it, i) => {
          const distance =
            ((i - current + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
          return (
            <button
              key={it.name}
              className="sleeve"
              aria-label={"Season " + (i + 1) + " " + it.name}
              aria-pressed={current === i}
              data-index={i}
              onClick={(e) => {
                if (e.detail === 0) pick(i);
              }}
              tabIndex={Math.abs(distance) > 1 ? -1 : 0}
              style={
                {
                  "--off": distance,
                  "--depth": Math.abs(distance),
                  zIndex: 5 - Math.abs(distance),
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
        <button aria-label="Previous season" onClick={() => pick(current - 1)}>
          ←
        </button>
        {chapters.map((item, i) => (
          <button
            className="tick"
            key={item.name}
            aria-label={"Select " + item.name}
            aria-current={i === current}
            onClick={() => pick(i)}
          >
            0{i + 1}
          </button>
        ))}
        <button aria-label="Next season" onClick={() => pick(current + 1)}>
          →
        </button>
      </div>
      <section key={current} className="chapter" aria-live="polite">
        <div>
          <span className="eyebrow">
            {alternate ? "Imagined timeline" : c.year}
          </span>
          <h1>{alternate ? "What if?" : c.subtitle}</h1>
        </div>
        <div>
          <p>{alternate ? c.alternate : c.story}</p>
          <div className="options">
            <Link className="primary-link" href={c.link}>
              {c.action}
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
              key={String(alternate)}
              text={alternate ? c.alternate : c.story}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
