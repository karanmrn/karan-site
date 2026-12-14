import { useEffect, useState } from "react";
import type { Room } from "@/lib/rooms/kit";
export function useRoomNews(room: Room) {
  const [news, set] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    async function read() {
      if (document.hidden) return;
      let next = "";
      try {
        const desk = room === "os";
        const res = await fetch(
          room === "pub" ? "/api/pints" : desk ? "/api/desk" : "/api/weekend",
          {
            priority: "low",
            signal: AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(4900),
            ]),
          },
        );
        if (res.ok && res.status !== 204) {
          const item = await res.json();
          if (room === "pub" && Array.isArray(item)) {
            next = item
              .slice(0, 3)
              .map((row) => [row.pub, row.drink, row.price].join(" · "))
              .join("\n");
          } else if (desk && item.repo) {
            const day = new Date(item.date).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              timeZone: "Europe/London",
            });
            next = item.action + " · " + item.repo + " · " + day;
          } else if (!desk && item.name)
            next = item.name + " · " + item.start + " London";
        }
      } catch {}
      if (controller.signal.aborted) return;
      set(next);
      timer = window.setTimeout(read, room === "os" ? 600000 : 300000);
    }
    const schedule = () => {
      clearTimeout(timer);
      if (!document.hidden)
        timer = window.setTimeout(read, room === "os" ? 950 : 350);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [room]);
  return news;
}
