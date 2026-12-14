"use client";
import { Walk } from "@/components/world/Walk";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import { music, spotifyProfile } from "@/data/music";
import { chapters } from "@/data/chapters";
import { useWorld, Narrate } from "@/components/world/World";
import { Race } from "./play";
const modes = [
  ["radio", "Karan Radio"],
  ["garage", "Pit wall"],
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
      {current === "garage" ? <Race /> : <Radio />}
    </Walk>
  );
}
function NowPlaying() {
  const [song, show] = useState<{
    title: string;
    artist: string;
    id: string;
  } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function read() {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/now-playing", {
          signal: controller.signal,
          priority: "low",
        });
        show(response.status === 200 ? await response.json() : null);
      } catch {
        if (!controller.signal.aborted) show(null);
      }
    }
    void read();
    const timer = setInterval(read, 45000);
    document.addEventListener("visibilitychange", read);
    return () => {
      clearInterval(timer);
      controller.abort();
      document.removeEventListener("visibilitychange", read);
    };
  }, []);
  return song ? (
    <a
      className="profile-link"
      href={"https://open.spotify.com/track/" + song.id}
      target="_blank"
      rel="noreferrer"
    >
      Karan is listening to {song.title} · {song.artist} on Spotify ↗
    </a>
  ) : null;
}
function Radio() {
  const { track, radio, sound } = useWorld();
  const [channel, tune] = useState(
    Math.max(
      0,
      lists.findIndex((l) => l.includes(track)),
    ),
  );
  const [initialTrack] = useState(track);
  const [song, pick] = useState(track < 0 ? 1 : track);
  const [spin, start] = useState(true);
  useEffect(() => {
    if (initialTrack >= 0) return;
    const id = requestAnimationFrame(() => {
      try {
        const previous = Number(localStorage.getItem("szn:vinyl"));
        const next =
          Number.isInteger(previous) && previous > 0 && previous < music.length
            ? (previous % (music.length - 1)) + 1
            : 1;
        pick(next);
        localStorage.setItem("szn:vinyl", String(next));
      } catch {}
    });
    return () => cancelAnimationFrame(id);
  }, [initialTrack]);
  function ambience() {
    sound.setVolume(sound.volume ? 0 : 0.39);
  }
  const current = music[song];
  function switchTo(i: number) {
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
      style={
        {
          "--tone":
            channel === 0
              ? chapters[(song - 1 + chapters.length) % chapters.length].tint
              : colours[channel],
        } as CSSProperties
      }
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
        {channel === 0 && <NowPlaying />}
        {channel < 2 ? (
          <>
            <p>
              {channel === 1
                ? "My London playlist. One for the train, the walk to the pub and the long way home."
                : "On the turntable · " +
                  current.name +
                  " by " +
                  current.artist}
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
            <small>Press play in Spotify to hear the music.</small>
          </>
        ) : channel === 2 ? (
          <>
            <p>Three chapters from Seasons, read by a computer.</p>
            {chapters.slice(4, 7).map((c) => (
              <div className="route-link" key={c.name}>
                {c.name}
                <Narrate text={c.story} />
              </div>
            ))}
          </>
        ) : (
          <>
            <p>Hear the city change as you move between rooms.</p>
            <button className="primary-link" onClick={ambience}>
              {sound.volume ? "Stop ambience" : "Listen to the Thames"}
            </button>
            <small>
              {sound.error
                ? "Sound unavailable"
                : "M to mute · Adjust volume in City settings"}
            </small>
          </>
        )}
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
