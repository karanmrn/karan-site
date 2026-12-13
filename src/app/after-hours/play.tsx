"use client";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useWorld } from "@/components/world/World";
import { stops } from "@/data/chapters";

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
      </div>
    </div>
  );
}
export function Court() {
  const [power, set] = useState(61),
    [range, aim] = useState(340);
  const [score, mark] = useState([0, 0]),
    [result, message] = useState("Aim for the centre of the hoop.");
  const ball = useRef<SVGCircleElement>(null);
  const animation = useRef<Animation | null>(null);
  const { paused } = useWorld();
  function shoot() {
    if (animation.current?.playState === "running") return;
    const d = power * 5.1;
    const good = Math.abs(d - range) < 16;
    const frames = Array.from({ length: 51 }, (_, i) => {
      const t = i / 50;
      return {
        transform:
          "translate(" + d * t + "px," + (-80 * t - 400 * t * (1 - t)) + "px)",
      };
    });
    const finish = () => {
      mark(([hits, n]) => [hits + Number(good), n + 1]);
      message(
        good
          ? "Swish. New distance."
          : d < range
            ? "Short. Add some power."
            : "Long. Ease off.",
      );
      if (good) aim(range > 305 ? 265 : range + 56);
    };
    if (paused) {
      finish();
      return;
    }
    animation.current = ball.current!.animate(frames, {
      duration: 930,
      easing: "linear",
    });
    animation.current.onfinish = finish;
  }
  return (
    <div className="night-card">
      <div className="story">
        <small className="eyebrow">
          Half court / {score[0]} of {score[1]} made
        </small>
        <h2>One more shot.</h2>
        <p aria-live="polite">{result}</p>
        <label>
          Power · {power}%
          <input
            aria-label="Shot power"
            type="range"
            min="35"
            max="85"
            value={power}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        <div className="options">
          <button className="primary-link" onClick={shoot}>
            Shoot ↑
          </button>
          <button
            className="chip"
            onClick={() => {
              animation.current?.cancel();
              mark([0, 0]);
              aim(340);
              message("Score reset.");
            }}
          >
            Reset
          </button>
        </div>
      </div>
      <svg viewBox="0 0 500 300" role="img" aria-label="Basketball court">
        <path stroke="#f2b67c" d="M0 270h500" />
        <ellipse cx="70" cy="270" rx="58" ry="8" fill="none" stroke="#f2b67c" />
        <g
          transform={"translate(" + (range + 52) + ",160)"}
          fill="none"
          stroke="#fff"
          strokeWidth="3"
        >
          <path d="M32 -65V8M28 0H-28L-14 36H14L28 0M32 -20h29v130" />
          <path d="M-30 0H30" stroke="#ff7642" strokeWidth="6" />
        </g>
        <circle
          ref={ball}
          cx="52"
          cy="240"
          r="14"
          stroke="#742d0b"
          fill="#ff7c39"
        />
      </svg>
    </div>
  );
}
export function Midnight() {
  const { scan, wire } = useWorld();
  const [night, open] = useState(false),
    [secret, set] = useState("");
  useEffect(() => {
    const tick = () =>
      open(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          timeZone: "Europe/London",
        }).format(new Date()) === "00",
      );
    const a = requestAnimationFrame(tick);
    const i = setInterval(tick, 30000);
    return () => {
      clearInterval(i);
      cancelAnimationFrame(a);
    };
  }, []);
  const unlocked =
    night || secret.trim() === "00:00" || secret.toLowerCase() === "midnight";
  return (
    <div className="night-card secret">
      <div>
        <span className="micro">Experimental room</span>
        <h2>{unlocked ? "The hidden floor" : "After midnight"}</h2>
        <p>
          {unlocked
            ? "You found the after-hours experiments. Try the city’s wireframe and visit the source of its shapes."
            : "The door opens at midnight in London. Enter the four digits on this door, including the colon, to skip ahead."}
        </p>
        {unlocked ? (
          <div className="options">
            <button className="chip" onClick={() => scan(!wire)}>
              {wire ? "Restore city" : "Blueprint London"}
            </button>
            <Link className="chip" href="/os?app=print">
              GitHub sculpture ↗
            </Link>
            <Link href="/os?app=museum" className="chip">
              Failures ↗
            </Link>
          </div>
        ) : (
          <input
            autoComplete="off"
            aria-label="Midnight code"
            className="field"
            placeholder="HH:MM"
            value={secret}
            onChange={(e) => set(e.target.value)}
          />
        )}
      </div>
      <div className={"nightdoor " + (unlocked ? "unlocked" : "")}>
        <Link href="/os?app=terminal" tabIndex={unlocked ? 0 : -1}>
          Enter OS ↗
        </Link>
        <b>00:00</b>
      </div>
    </div>
  );
}
export function Postcard() {
  const { history } = useWorld();
  const [place, set] = useState(0),
    [to, name] = useState(""),
    [project, choose] = useState("PubMaxx");
  const node = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState("");
  const stamp = JSON.stringify([place, to, project, history]);
  useEffect(() => {
    const canvas = node.current!,
      ctx = canvas.getContext("2d")!,
      img = new Image();
    img.onload = () => {
      ctx.fillStyle = "#f4ebcd";
      ctx.fillRect(0, 0, 1080, 810);
      ctx.drawImage(img, 32, 32, 1016, 626);
      const shade = ctx.createLinearGradient(0, 350, 0, 658);
      shade.addColorStop(0, "transparent");
      shade.addColorStop(1, "#000a1ce8");
      ctx.fillStyle = shade;
      ctx.fillRect(32, 350, 1016, 308);
      ctx.fillStyle = "#fff4de";
      ctx.font = "italic 68px Georgia";
      ctx.fillText(to ? "For " + to : "London after dark", 68, 553, 900);
      ctx.font = "23px monospace";
      ctx.fillText(stops[place] + "   /   " + project, 68, 609);
      ctx.fillStyle = "#14233c";
      ctx.font = "bold 24px monospace";
      ctx.fillText(
        "KARANSZN.COM    /    " + new Date().toLocaleDateString("en-GB"),
        48,
        718,
      );
      ctx.font = "21px monospace";
      ctx.fillText(
        history.slice(-5).join("  ·  ").toUpperCase() || "LONDON",
        48,
        770,
        974,
      );
      ctx.strokeStyle = "#bc4b2e";
      ctx.lineWidth = 3;
      ctx.strokeRect(910, 680, 115, 62);
      ctx.fillStyle = "#bc4b2e";
      ctx.fillText("SZN 0" + (place + 1), 927, 718);
    };
    img.addEventListener("load", () => {
      if (img.onload) setDrawn(stamp);
    });
    img.src = "/images/london-" + place + ".webp";
    return () => {
      img.onload = null;
    };
  }, [history, place, to, project, stamp]);
  return (
    <div className="night-card">
      <div className="story">
        <small className="micro">A souvenir of your visit</small>
        <h2>Post from London.</h2>
        <p>
          Choose your view and favourite project. Your last five stops appear
          along the bottom.
        </p>
        <input
          className="field"
          maxLength={32}
          value={to}
          placeholder="First name (optional)"
          aria-label="Recipient"
          onChange={(e) => name(e.target.value)}
        />
        <div className="options">
          <select
            aria-label="Postcard landmark"
            value={place}
            onChange={(e) => set(+e.target.value)}
          >
            {stops.map((s, i) => (
              <option value={i} key={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Favourite project"
            value={project}
            onChange={(e) => choose(e.target.value)}
          >
            {["PubMaxx", "Evie", "kstack", "Fleet Deck", "Karan OS"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
        </div>
        <div className="options">
          <button
            disabled={stamp !== drawn}
            className="primary-link"
            onClick={() => {
              const a = document.createElement("a");
              a.href = node.current!.toDataURL();
              a.download = "karanszn-london.png";
              a.click();
            }}
          >
            Download postcard ↓
          </button>
        </div>
      </div>
      <canvas
        ref={node}
        width="1080"
        height="810"
        aria-label="Your London postcard"
      />
    </div>
  );
}
