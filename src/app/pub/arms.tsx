"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useWorld } from "@/components/world/World";
import { Contact, remember } from "@/components/Contact";
const offers = [
  ["The Rochester Castle", "Hackney", "Bud Light", 243, "1dyrfr0"],
  ["The Kentish Drovers", "Southwark", "Bud Light", 243, "1fabngq"],
  ["The Moon on the Square", "Hounslow", "Bud Light", 243, "86sj0g"],
  ["The Coronation Hall", "Kingston upon Thames", "Bud Light", 259, "d7vcn6"],
  ["The Lighterman", "Barking and Dagenham", "Heineken 0.0", 350, "2k18dw"],
  ["The Chequers", "Redbridge", "Heineken 0.0", 360, "1xgdsel"],
  ["The Old Hall Tavern", "Waltham Forest", "Heineken 0.0", 385, "sszyaw"],
  ["The Brownswood", "Hackney", "Virgin Bloody Mary AF", 400, "1vse4lh"],
] as const;
const money = (p: number) => "£" + (p / 100).toFixed(2);
const menus = ["Bar", "Budget", "Challenge", "Under the hood", "Receipt"];
export function Interior({ choose }: { choose: (i: number) => void }) {
  const { radio } = useWorld();
  const room = useRef<HTMLDivElement>(null);
  return (
    <div
      className="interior"
      ref={room}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") {
          const b = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty(
            "--pan",
            ((e.clientX - b.x) / b.width - 0.5) * -8 + "deg",
          );
        }
      }}
      onPointerLeave={(e) => e.currentTarget.style.removeProperty("--pan")}
    >
      <div className="backbar">
        <div className="pub-sign">
          <b>PUBMAXX</b>
          <em>Arms</em>
        </div>
        {[0, 1].map((r) => (
          <div key={r} className={"bottles rack" + r}>
            {Array.from({ length: 21 }, (_, i) => (
              <i
                key={i}
                style={{ height: 48 + ((i * 31 + r * 13) % 48) + "%" }}
              />
            ))}
          </div>
        ))}
        <button className="chalk" onClick={() => choose(2)}>
          <em>Tonight</em>
          <b>£12</b>4 friends
          <br />
          30 seconds
          <br />
          Play →
        </button>
        <button className="jukebox" onClick={() => radio(0)}>
          ♫<small>JUKEBOX</small>
        </button>
        <div className="bar-top" />
        <div className="taps">
          {["Budget", "Play", "X-ray", "Bill"].map((label, i) => (
            <button key={label} onClick={() => choose(i + 1)}>
              <i>{label}</i>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
export function Arms({ tap }: { tap: number }) {
  const [mode, set] = useState(menus[tap] ? tap : 0),
    [budget, pour] = useState(500),
    [af, toggle] = useState(false);
  const [seconds, count] = useState(30),
    [running, run] = useState(false);
  const [pint, beer] = useState(-1),
    [zero, soft] = useState(-1),
    [end, finish] = useState("");
  const expiry = useRef(0);
  const { wire, scan, visit } = useWorld();
  const match = offers.filter((v, i) => i >= 4 === af && v[3] <= budget);
  const total =
    pint < 0 || zero < 0 ? 0 : offers[pint][3] * 3 + offers[zero][3];
  function choose(i: number) {
    set(i);
    remember("PubMaxx");
    visit("PubMaxx Arms");
    if (i !== 2) run(false);
  }
  function begin() {
    expiry.current = Date.now() + 30000;
    count(30);
    beer(-1);
    soft(-1);
    finish("");
    run(true);
  }
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((expiry.current - Date.now()) / 1000),
      );
      count(remaining);
      if (!remaining) {
        run(false);
        finish("Time’s up. Try again or look at the answer.");
      }
    }, 150);
    return () => clearInterval(timer);
  }, [running]);
  function check() {
    if (Date.now() >= expiry.current) return;
    if (pint === 0 && zero === 7) {
      run(false);
      finish("You got it. Both stops are in Hackney.");
      visit("Challenge won");
      set(4);
    } else
      finish("Check both boroughs. The whole group wants to stay in Hackney.");
  }
  return (
    <main className="frame world arms" id="main-content">
      <div className="record-head">
        <h1>The PubMaxx Arms</h1>
        <a
          className="chip"
          href="https://pubmaxxing.com"
          target="_blank"
          rel="noreferrer"
        >
          Live PubMaxx ↗
        </a>
      </div>
      <div className="pub-room">
        <Interior choose={choose} />
        <div className="pub-panel">
          <div className="options">
            {menus.map((label, i) => (
              <button
                key={label}
                className="chip"
                aria-pressed={mode === i}
                onClick={() => choose(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div key={mode} className="story">
            {mode === 0 && (
              <>
                <small className="eyebrow">London / A fictional local</small>
                <h2>What’s your round?</h2>
                <p>
                  Try the taps. Pick a budget, get four friends a round in
                  Hackney or see how I built PubMaxx.
                </p>
                <div className="options">
                  <button className="primary-link" onClick={() => choose(2)}>
                    Take the challenge →
                  </button>
                  <Link className="chip" href="/after-hours">
                    Jukebox ↗
                  </Link>
                </div>
              </>
            )}
            {mode === 1 && (
              <>
                <h2>{money(budget)} a drink</h2>
                <div className="options">
                  {["Pints", "Alcohol-free"].map((s, i) => (
                    <button
                      key={s}
                      className="chip"
                      aria-pressed={af === !!i}
                      onClick={() => toggle(!!i)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="pour">
                  <label className="glass">
                    <i style={{ height: budget / 10 + "%" }} />
                    <input
                      aria-label="Drink budget"
                      type="range"
                      value={budget}
                      min={0}
                      max={1000}
                      step={1}
                      onChange={(e) => pour(+e.target.value)}
                    />
                  </label>
                  <div>
                    <small>Drag the glass · {match.length} / 4 examples</small>
                    {match.map(([venue, , drink, price, id]) => (
                      <a
                        key={venue}
                        href={"https://pubmaxxing.com/map?sel=venue-" + id}
                        className="route-link"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>
                          {venue} ↗<br />
                          {drink}
                        </span>
                        {money(price)}
                      </a>
                    ))}
                    {!match.length && <p>Raise your budget to see a match.</p>}
                  </div>
                </div>
                <a
                  className="textlink"
                  target="_blank"
                  rel="noreferrer"
                  href={
                    "https://pubmaxxing.com/map?" +
                    (af ? "drink=alcohol-free&drinkMax=" : "max=") +
                    (budget / 100).toFixed(2)
                  }
                >
                  Check the live map ↗
                </a>
              </>
            )}
            {mode === 2 && (
              <>
                <h2>{running ? seconds + "s left" : "Four friends. £12."}</h2>
                <p>
                  Three pints, one alcohol-free drink. Choose two pubs in
                  Hackney. Spend at most £12 in total.
                </p>
                {running && (
                  <>
                    {[false, true].map((z) => (
                      <select
                        key={String(z)}
                        className="field"
                        aria-label={z ? "Alcohol-free pub" : "Pint pub"}
                        value={z ? zero : pint}
                        onChange={(e) => (z ? soft : beer)(+e.target.value)}
                      >
                        <option value={-1}>
                          {z ? "One alcohol-free drink" : "Three pints"}
                        </option>
                        {offers.map(([name, area, , price], i) =>
                          i >= 4 === z ? (
                            <option value={i} key={name}>
                              {area} · {name} · {money(price)}
                            </option>
                          ) : null,
                        )}
                      </select>
                    ))}
                  </>
                )}
                <p role="status">{end}</p>
                <div className="options">
                  {running ? (
                    <button
                      disabled={!total}
                      className="primary-link"
                      onClick={check}
                    >
                      Check round {total ? money(total) : ""}
                    </button>
                  ) : (
                    <button className="primary-link" onClick={begin}>
                      Start 30 seconds
                    </button>
                  )}
                  <button className="chip" onClick={() => choose(4)}>
                    See answer
                  </button>
                </div>
              </>
            )}
            {mode === 3 && (
              <>
                <h2>Follow a pint.</h2>
                <p>Here’s the data behind this example.</p>
                <ol>
                  {[
                    "Read the listing · The Rochester Castle, Hackney",
                    "Keep its venue ID · 1dyrfr0",
                    "Record the drink, amount and date · Bud Light, £2.43, 13 Dec 2026",
                    "Filter by budget · compare 243 pence with your limit of " +
                      budget +
                      " pence",
                    budget >= 243
                      ? "Show the matching pub on the map."
                      : "Exclude this pub until the budget rises.",
                  ].map((s, i) => (
                    <li className="route-link" key={s}>
                      <small>0{i + 1}</small>
                      {s}
                    </li>
                  ))}
                </ol>
                <div className="options">
                  <button className="chip" onClick={() => scan(!wire)}>
                    {wire ? "Restore lights" : "X-ray the city"}
                  </button>
                  <Contact className="chip" subject="PubMaxx engineering">
                    Ask Karan
                  </Contact>
                </div>
              </>
            )}
            {mode === 4 && (
              <>
                <div className="bill">
                  <b>PUBMAXX　/　HACKNEY</b>
                  <p>
                    {end.startsWith("You")
                      ? "Solved with " + seconds + "s left"
                      : "Example solution"}
                  </p>
                  <hr />
                  <a href="https://pubmaxxing.com/map?sel=venue-1dyrfr0">
                    The Rochester Castle ↗
                  </a>
                  <br />3 × Bud Light　 £7.29
                  <br />
                  <br />
                  <a href="https://pubmaxxing.com/map?sel=venue-1vse4lh">
                    The Brownswood ↗
                  </a>
                  <br />1 × Virgin Bloody Mary AF　 £4.00
                  <hr />
                  TOTAL　 £11.29
                  <br />
                  CHANGE　 £0.71
                </div>
                <div className="options">
                  <a
                    href="https://pubmaxxing.com/plan"
                    className="primary-link"
                  >
                    Plan a real crawl ↗
                  </a>
                  <Link href="/after-hours?mode=postcard" className="chip">
                    Make a postcard
                  </Link>
                </div>
              </>
            )}
          </div>
          <small className="prices">
            Sample listings from <a href="https://pubmaxxing.com/">PubMaxx</a>,
            13 Dec 2026. Check prices before you go. 18+.
          </small>
        </div>
      </div>
    </main>
  );
}
