"use client";
import { useEffect, useState } from "react";
function Calendar() {
  const [races, set] = useState<
    { name: string; start: string; past: boolean }[]
  >([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/weekend?calendar", {
      signal: controller.signal,
      priority: "low",
    })
      .then(async (res) => {
        if (res.status === 200) set(await res.json());
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  if (!races.length) return null;
  return (
    <section className="race-dates">
      <small>{races[0].past ? "Last races" : "Next races"} · London time</small>
      <ol>
        {races.map((r) => (
          <li key={r.start}>
            {r.name}
            <time dateTime={r.start}>
              {new Date(r.start).toLocaleString("en-GB", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Europe/London",
              })}
            </time>
          </li>
        ))}
      </ol>
    </section>
  );
}
export function Race() {
  const [lap, change] = useState(5),
    [rain, forecast] = useState(7);
  const time = (pit: number) =>
    Array.from({ length: 12 }, (_, i) => {
      const l = i + 1,
        wet = l >= rain,
        inter = l >= pit;
      return (
        84 +
        (inter ? (wet ? 3 : 8) : wet ? 16 : 0) +
        (inter ? (l - pit) * 0.48 : i * 0.28) +
        (l === pit ? 18 : 0)
      );
    });
  const laps = time(lap),
    sum = (a: number[]) => a.reduce((n, x) => n + x, 0);
  const best = Math.min(
    ...Array.from({ length: 12 }, (_, i) => sum(time(i + 1))),
  );
  return (
    <div className="night-card">
      <div className="story">
        <small className="eyebrow">Strategy game / 12 laps</small>
        <h2>Beat the rain.</h2>
        <p>
          Start on slicks. Stop once for intermediates. Rain starts on lap{" "}
          {rain}. Each stop costs 18 seconds in this simulation.
        </p>
        <label>
          Pit on lap {lap}
          <input
            aria-label="Pit lap"
            type="range"
            min="1"
            max="12"
            value={lap}
            onChange={(e) => change(+e.target.value)}
          />
        </label>
        <p role="status">
          {sum(laps).toFixed(1)}s total ·{" "}
          {sum(laps) - best < 0.01
            ? "Fastest strategy!"
            : (sum(laps) - best).toFixed(1) + "s off the best time"}
        </p>
        <button className="chip" onClick={() => forecast(3 + ((rain + 2) % 8))}>
          New forecast
        </button>
      </div>
      <div>
        <div className="lapchart">
          {laps.map((t, i) => (
            <div
              key={i}
              style={{
                height: (t - 74) * 2.3 + "%",
                backgroundColor: i + 1 < lap ? "#ff995d" : "#88dace",
              }}
            >
              <small>{i + 1}</small>
            </div>
          ))}
        </div>
        <p>Lap times · Orange slicks / Mint intermediates</p>
        <Calendar />
      </div>
    </div>
  );
}
