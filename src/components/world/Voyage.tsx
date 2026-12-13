"use client";
import { Passage as Link, usePassage } from "./Passage";
import { useEffect, useState, type ReactNode, type CSSProperties } from "react";

import { Interior } from "@/app/pub/arms";
import { Desk } from "@/app/os/desk";
import { Deck } from "@/app/after-hours/radio";
import { Press } from "./Press";
import { useWorld } from "./World";

const line = [
  ["bridge", "Tower Bridge"],
  ["pub", "PubMaxx"],
  ["os", "Karan OS"],
  ["after-hours", "After Hours"],
  ["x", "On X"],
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

export function Voyage({ children }: { children: ReactNode }) {
  const travel = usePassage();
  const { ask, radio, paused, visit } = useWorld();
  const [spin, start] = useState(true);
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
      <div className="onboard">
        {children}
        <div className="passing" aria-hidden="true" />
        <section className="stop local" data-scene="1" id="stop-pub" inert>
          <div className="stories">
            <span className="byline">The PubMaxx Arms</span>
            <h2>
              Whose <em>round?</em>
            </h2>
            <p>
              Three pints and something alcohol-free. You’ve got £12 and 30
              seconds to find them in Hackney.
            </p>
            <div className="ways">
              <Link href="/pub" className="primary-link">
                Enter the pub ↗
              </Link>
              <Link href="/pub?tap=2">Take the challenge →</Link>
            </div>
          </div>
          <div className="prop pub-prop">
            <Interior choose={(i) => travel("/pub?tap=" + i)} />
          </div>
        </section>
        <section className="stop office" data-scene="2" id="stop-os" inert>
          <div className="stories">
            <span className="byline">The Shard　/　Karan OS</span>
            <h2>
              At my <em>desk.</em>
            </h2>
            <p>
              A test passed on one Mac and failed on the other. The clue was in
              the parent process.
            </p>
            <div className="ways">
              <Link href="/os" className="primary-link">
                Open Karan OS ↗
              </Link>
              <Link href="/os?app=replay">Replay the fix →</Link>
            </div>
          </div>
          <div className="prop studio-prop">
            <Desk ask={ask} launch={(id) => travel("/os?app=" + id)} />
          </div>
        </section>
        <section
          className="stop listening"
          data-scene="3"
          id="stop-after-hours"
          inert
        >
          <div className="stories">
            <span className="byline">London Eye　/　After Hours</span>
            <h2>
              One more <em>track.</em>
            </h2>
            <p>LondonMaxxing is my playlist for the long way home.</p>
            <div className="ways">
              <Link href="/after-hours" className="primary-link">
                After Hours ↗
              </Link>
              <button onClick={() => radio(0)}>Open Spotify ♫</button>
            </div>
          </div>
          <div className="prop vinyl-prop">
            <Deck label="LondonMaxxing" spin={spin} start={start} />
          </div>
        </section>
        <section className="stop news" data-scene="4" id="stop-x" inert>
          <Press />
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
