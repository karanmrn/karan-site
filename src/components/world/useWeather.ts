import { useEffect, useState } from "react";
import { isCurrent, type LondonWeather } from "@/lib/london/weather";

export function useWeather(live: boolean) {
  const [reading, update] = useState<LondonWeather | null>(null);
  useEffect(() => {
    if (!live) return;
    const controller = new AbortController();
    let timer: number,
      due = 0,
      busy = false;
    async function refresh() {
      window.clearTimeout(timer);
      if (document.hidden || busy || controller.signal.aborted) return;
      if (Date.now() < due) {
        timer = window.setTimeout(refresh, due - Date.now());
        return;
      }
      busy = true;
      let result: unknown;
      try {
        const response = await fetch("/api/weather", {
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(5000),
          ]),
          priority: "low",
        });
        if (response.ok && response.status !== 204)
          result = await response.json();
      } catch {
        /* Use the last recent reading or the unmodified scene. */
      }
      busy = false;
      if (controller.signal.aborted) return;
      if (isCurrent(result)) {
        const next = result;
        update(next);
        due = Math.min(Date.now() + 900000, (next.time + 2280) * 1000);
      } else {
        update((previous) => (isCurrent(previous) ? previous : null));
        due = Date.now() + 180000;
      }
      timer = window.setTimeout(refresh, Math.max(60000, due - Date.now()));
    }
    // Let hydration, the first city frame and saved sky preferences run first.
    timer = window.setTimeout(refresh, 240);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [live]);
  return live && isCurrent(reading) ? reading : null;
}
