import { useSyncExternalStore } from "react";

type Mode = "light" | "dark" | "system";
const query = "(prefers-color-scheme: light)";
function apply(pref: Mode) {
  const root = document.documentElement;
  root.dataset.mode = pref;
  root.dataset.theme =
    pref === "system" ? (matchMedia(query).matches ? "light" : "dark") : pref;
}
export function setMode(pref: Mode) {
  apply(pref);
  try {
    if (pref === "system") localStorage.removeItem("szn:theme");
    else localStorage.setItem("szn:theme", pref);
  } catch {
    /* The appearance still works with storage disabled. */
  }
  window.dispatchEvent(new Event("appearance"));
}
function subscribe(change: () => void) {
  const device = matchMedia(query);
  const follow = () => {
    if (document.documentElement.dataset.mode === "system") {
      apply("system");
      change();
    }
  };
  function sync(e: StorageEvent) {
    if (e.key !== null && e.key !== "szn:theme") return;
    apply(
      e.newValue === "light" || e.newValue === "dark" ? e.newValue : "system",
    );
    change();
  }
  follow();
  device.addEventListener("change", follow);
  window.addEventListener("appearance", change);
  window.addEventListener("storage", sync);
  return () => {
    device.removeEventListener("change", follow);
    window.removeEventListener("appearance", change);
    window.removeEventListener("storage", sync);
  };
}
const snapshot = () => document.documentElement.dataset.theme === "light";
export function useDaylight() {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
