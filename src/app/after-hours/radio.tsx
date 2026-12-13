"use client";
import { Walk } from "@/components/world/Walk";
import { random } from "@/lib/london/geometry";
import Link from "next/link";
import { useState, useRef, useEffect, type CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import { music, spotifyProfile } from "@/data/music";
import { chapters } from "@/data/chapters";
import { useWorld, Narrate } from "@/components/world/World";
import { Race, Court, Midnight, Postcard } from "./play";
const modes = [
  ["radio", "Karan Radio"],
  ["flat", "Apartment"],
  ["garage", "Pit wall"],
  ["court", "Free throws"],
  ["postcard", "Postcard"],
  ["midnight", "00:00"],
];
const stations = ["Favourites", "LondonMaxxing", "Transmission", "Thames FM"];
const lists = [music.slice(1).map((_, i) => i + 1), [0], [], []];
const colours = ["#fba982", "#8ddaac", "#fac95e", "#9bbdff"];
export function After() {
  const params = useSearchParams();
  if (!params.has("mode")) return <Walk room="after-hours" />;
  const current =
    modes.find((m) => m[0] === params.get("mode"))?.[0] || "radio";
  return (
    <Walk room="after-hours">
      <details className="switch" key={current}>
        <summary>After Hours</summary>{" "}
        <nav className="options" aria-label="After Hours">
          {modes.map(([id, label]) => (
            <Link
              key={id}
              className="chip"
              aria-current={current === id ? "page" : undefined}
              href={"/after-hours?mode=" + id}
              scroll={false}
            >
              {label}
            </Link>
          ))}
        </nav>
      </details>
      {current === "radio" ? (
        <Radio />
      ) : current === "flat" ? (
        <Flat />
      ) : current === "garage" ? (
        <Race />
      ) : current === "court" ? (
        <Court />
      ) : current === "postcard" ? (
        <Postcard />
      ) : (
        <Midnight />
      )}
    </Walk>
  );
}
function Radio() {
  const { track, radio } = useWorld();
  const [channel, tune] = useState(
    Math.max(
      0,
      lists.findIndex((l) => l.includes(track)),
    ),
  );
  const [song, pick] = useState(track < 0 ? 1 : track);
  const [spin, start] = useState(true);
  const [air, sound] = useState(false),
    [error, report] = useState("");
  const audio = useRef<AudioContext | null>(null);
  function stop() {
    void audio.current?.close();
    audio.current = null;
    sound(false);
  }
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  function ambience() {
    if (audio.current) {
      stop();
      return;
    }
    try {
      const ctx = new AudioContext();
      audio.current = ctx;
      const noise = random(84);
      const wave = ctx.createBuffer(2, ctx.sampleRate * 8, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const data = wave.getChannelData(c);
        let last = 0;
        for (let i = 0; i < data.length; i++) {
          last = last * 0.954 + (noise() - 0.5) * 0.065;
          data[i] =
            last *
              (0.29 + 0.13 * Math.sin((8 * Math.PI * i) / data.length + c)) +
            (noise() - 0.5) * 0.026;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = wave;
      src.loop = true;
      src.connect(ctx.destination);
      src.start();
      for (const hz of [110, 164.81, 220.25, 277.18]) {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain(),
          pulse = ctx.createOscillator(),
          depth = ctx.createGain();
        osc.frequency.value = hz;
        gain.gain.value = 0.016;
        pulse.frequency.value = 0.04 + hz * 0.00023;
        depth.gain.value = 0.013;
        pulse.connect(depth).connect(gain.gain);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        pulse.start();
      }
      void ctx.resume();
      sound(true);
    } catch {
      report("Audio is unavailable in this browser.");
    }
  }
  const current = music[song];
  function switchTo(i: number) {
    stop();
    if (i > 1) radio(-1);
    speechSynthesisSafe();
    tune(i);
    pick(lists[i][0] ?? 0);
    start(true);
  }
  function speechSynthesisSafe() {
    window.speechSynthesis?.cancel();
  }
  function play(i: number) {
    pick(i);
    start(true);
    radio(i);
  }
  return (
    <section
      className="radio-room"
      style={{ "--tone": colours[channel] } as CSSProperties}
    >
      <div className="player-panel">
        <div className="station-list">
          {stations.map((s, i) => (
            <button
              key={s}
              aria-pressed={channel === i}
              onClick={() => switchTo(i)}
            >
              {s}
            </button>
          ))}
        </div>
        <Deck
          label={channel === 0 ? current.name : stations[channel]}
          spin={spin}
          start={start}
        />
      </div>
      <div className="radio-copy" key={channel}>
        <span className="eyebrow">Karan Radio　/　0{channel + 1}</span>
        <h2>{stations[channel]}</h2>
        {channel < 2 ? (
          <>
            <p>
              {channel === 1
                ? "My London playlist. One for the train, the walk to the pub and the long way home."
                : "A few records from my Spotify Liked Songs."}
            </p>
            {lists[channel].length > 1 && (
              <div className="tracks-list">
                {lists[channel].map((i, j) => (
                  <button
                    key={i}
                    aria-pressed={track === i}
                    onClick={() => play(i)}
                  >
                    <span>
                      {track === i ? "♫" : String(j + 1).padStart(2, "0")}
                    </span>
                    <span>
                      {music[i].name}
                      <small>{music[i].artist}</small>
                    </span>
                    <span aria-hidden="true">▷</span>
                  </button>
                ))}
              </div>
            )}
            {channel === 1 && (
              <div className="options">
                <button className="primary-link" onClick={() => play(song)}>
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="12" fill="currentColor" />
                    <path
                      d="M4 8q9-3 16 1M5 12q8-2.5 14 1M6 16q6-2 11 .6"
                      fill="none"
                      stroke={colours[channel]}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  Spotify player
                </button>
                <a
                  className="chip"
                  href={current.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open playlist ↗
                </a>
              </div>
            )}
            <a
              className="profile-link"
              href={spotifyProfile}
              target="_blank"
              rel="noreferrer"
            >
              Karan Manoharan on Spotify ↗
            </a>
            <small>
              Press play inside Spotify. The platter controls motion only.
            </small>
          </>
        ) : channel === 2 ? (
          <>
            <p>
              Short stories from my life as an engineer. Computer narration
              reads each chapter.
            </p>
            {chapters.slice(4, 7).map((c) => (
              <div className="route-link" key={c.name}>
                {c.name}
                <Narrate text={c.story} />
              </div>
            ))}
          </>
        ) : (
          <>
            <p>
              An original soundscape of rain, river noise and slow chords.
              Synthesised in your browser.
            </p>
            <button className="primary-link" onClick={ambience}>
              {air ? "Stop ambience" : "Listen to the Thames"}
            </button>
            <small>{error}</small>
          </>
        )}
      </div>
    </section>
  );
}

function Flat() {
  const { radio, ask } = useWorld();
  return (
    <section className="flat">
      <div className="story">
        <small className="micro">An imagined London flat</small>
        <h2>Come on in.</h2>
        <p>
          The desk is for building. The rest of the room is for switching off.
          Pick an object to explore.
        </p>
      </div>
      <div className="wall">
        <Link className="art-print" href="/seasons">
          <span>CHENNAI</span>
          <b>◒</b>
          <small>SEASONS / 01</small>
        </Link>
        <div className="window-pane">
          <i />
          <i />
        </div>
        <Link
          className="hoop"
          href="/after-hours?mode=court"
          aria-label="Play basketball"
        >
          <span />
        </Link>
        <div className="flat-desk">
          <Link className="flat-screen" href="/os">
            Karan OS ↗
          </Link>
          <button aria-label="Ask Evie in the flat" onClick={ask}>
            <i className="orb" />
          </button>
          <button
            className="lp"
            aria-label="Listen to LondonMaxxing"
            onClick={() => radio(0)}
          />
        </div>
        <Link href="/after-hours?mode=garage" className="racecar">
          01　Pit wall →
        </Link>
      </div>
    </section>
  );
}

export function Deck({
  label,
  spin,
  start,
}: {
  label: string;
  spin: boolean;
  start: (v: boolean) => void;
}) {
  const { paused } = useWorld();
  return (
    <div className="deck-wrap">
      <div className="deck" data-running={spin && !paused}>
        <div className="hardware">
          <span>KS-07</span>
          <span>STEREO　◉</span>
        </div>
        <button
          aria-label={spin ? "Stop the platter" : "Spin the platter"}
          className="platter"
          onClick={() => start(!spin)}
        >
          <span className="groove">
            <i />
            <b>KS</b>
            <small>{label}</small>
          </span>
        </button>
        <div className="arm-pin">
          <i />
        </div>
        <div className="arm" />
        <div className="slider" />
        <div className="leds">● ● ●</div>
        <button
          aria-label="Toggle record motion"
          className="platter-power"
          onClick={() => start(!spin)}
        >
          {spin ? "Ⅱ" : "▶"}
        </button>
      </div>
    </div>
  );
}
