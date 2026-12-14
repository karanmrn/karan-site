const key = "szn:last";
const stops = new Map([
  ["#to-pub", "Pubmaxxing"],
  ["#to-os", "Karan OS"],
  ["#to-projects", "Open source"],
  ["#to-contributions", "Contributions"],
  ["/pub", "Pubmaxxing"],
  ["/os", "Karan OS"],
  ["/after-hours", "After Hours"],
  ["/seasons", "Seasons"],
  ["/resume", "Experience"],
  ["/projects", "Projects"],
  ["/x", "X"],
]);
export function remember(path: string) {
  if (!stops.has(path)) return;
  try {
    localStorage.setItem(key, path);
  } catch {}
}
export function forget() {
  try {
    localStorage.removeItem(key);
    localStorage.removeItem("szn:underground");
    localStorage.removeItem("szn:vinyl");
  } catch {}
  window.dispatchEvent(new Event("clear-trail"));
}
export function previous() {
  try {
    const href = localStorage.getItem(key) || "";
    const name = stops.get(href);
    if (name) return { href, name };
  } catch {}
  return null;
}
