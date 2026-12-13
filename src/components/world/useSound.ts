import { useCallback, useEffect, useRef, useState } from "react";
import { soundscape } from "@/lib/london/sound";
import type { Room } from "@/lib/rooms/kit";
export function useSound(path: string, wet: number, music: boolean) {
  const mixer = useRef<ReturnType<typeof soundscape> | null>(null);
  const [volume, show] = useState(0);
  const [error, report] = useState(false);
  const setVolume = useCallback((v: number) => {
    try {
      if (v > 0) mixer.current ??= soundscape();
      mixer.current?.setLevel(v);
      report(false);
      show(v);
    } catch {
      report(true);
    }
  }, []);
  const listen = useCallback(
    (room: Room, entry: number, x: number, z: number, yaw: number) => {
      if (entry <= 0) mixer.current?.at("river");
      else mixer.current?.at(room, entry, x, z, yaw);
    },
    [],
  );
  useEffect(() => {
    const mix = mixer.current;
    if (!mix) return;
    if (path === "/" && document.querySelector(".spatial:not([inert])")) {
      const current = document.querySelector<HTMLElement>(
        ".spatial:not([inert]) .walkspace",
      );
      if (current)
        mix.at(current.dataset.roomId as Room, Number(current.dataset.entry));
    } else if (path === "/pub" || path === "/os" || path === "/after-hours")
      mix.at(path.slice(1) as Room, 1);
    else mix.at("river");
  }, [path, volume]);
  useEffect(() => {
    mixer.current?.weather(wet);
  }, [wet, volume]);
  useEffect(() => {
    const adjust = () =>
      mixer.current?.duck(music || !!window.speechSynthesis?.speaking);
    adjust();
    if (!volume) return;
    const id = window.setInterval(adjust, 350);
    return () => clearInterval(id);
  }, [music, volume]);
  useEffect(
    () => () => {
      mixer.current?.close();
      mixer.current = null;
    },
    [],
  );
  return { listen, volume, setVolume, error };
}
