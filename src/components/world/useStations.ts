import { useEffect, useState } from "react";
import snapshot from "@/data/repositories.json";
export type Station = (typeof snapshot)[number];

export function riverside(repos: Station[]) {
  return repos.filter((repo) => !repo.fork).slice(0, 6);
}
let cached: Station[] | undefined;
let expires = 0;
let pending: Promise<Station[]> | undefined;

export function stations() {
  if (cached && Date.now() < expires) return Promise.resolve(cached);
  return (pending ??= fetch("/api/underground", {
    priority: "low",
    signal: AbortSignal.timeout(8500),
  })
    .then(async (response) => {
      if (response.ok && response.status !== 204) {
        const fresh: Station[] = await response.json();
        if (fresh.length) {
          cached = fresh;
          expires = Date.now() + 600000;
        }
      }
      return cached ?? snapshot;
    })
    .catch(() => cached ?? snapshot)
    .finally(() => {
      pending = undefined;
    }));
}
export function useStations() {
  const [list, set] = useState<Station[]>(snapshot);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (!document.hidden)
        void stations().then((rows) => {
          if (active) set(rows);
        });
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return list;
}
