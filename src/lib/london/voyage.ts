// One unit of distance is the journey between two stops. The camera and the
// interior objects sample the same position, including when scrolling backwards.
export function smooth(a: number, b: number, v: number) {
  const u = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
export function flight(position: number) {
  const p = Math.min(4, Math.max(0, position));
  const segment = Math.floor(p);
  const t = p - segment;
  const move = smooth(segment === 0 ? 0.045 : 0.23, 0.69, t);
  const stop = segment + Number(move > 0.5);
  const travel = Math.sin(move * Math.PI);
  const exit = segment === 0 ? 0 : 1 - smooth(0.12, 0.28, t);
  const approach = smooth(0.675, 0.917, t);
  const enter = Math.max(exit, approach) * (1 - smooth(4.13, 4.35, position));
  const intro = smooth(0, 0.28, p) * (1 - smooth(4.22, 4.35, position));
  return { scene: segment + move, stop, travel, enter, intro, position };
}

export function bindVoyage(root: HTMLElement) {
  const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-scene]"));
  const rooms = panels.map((el) => el.querySelector<HTMLElement>(".walkspace"));
  const stops = Array.from(
    root.querySelectorAll<HTMLAnchorElement>(".river-line a"),
  );
  const heading = root.querySelector<HTMLElement>(".passing")!;
  const river = document.querySelector<HTMLElement>(".river")!;
  const hint = root.querySelector<HTMLElement>(".trace-start")!;
  const position = root.querySelector<SVGPathElement>(".traced")!;
  let previous = -1;
  return (progress: number, paused: boolean) => {
    const { stop, travel, enter, intro } = flight(progress);
    const atRest = paused ? Math.round(Math.min(progress, 4)) : stop;
    if (atRest !== previous) {
      previous = atRest;
      stops.forEach((link, i) => {
        if (i === atRest) link.setAttribute("aria-current", "step");
        else link.removeAttribute("aria-current");
      });
      heading.textContent = [
        "Tower Bridge",
        "The PubMaxx Arms",
        "The Shard",
        "London Eye",
        "Westminster",
      ][atRest];
    }
    position.style.strokeDashoffset = String(1 - Math.min(1, progress / 4));
    heading.style.opacity = String(
      paused
        ? 0
        : Math.max(0, 1 - travel * 3) *
            smooth(0.36, 0.64, progress % 1) *
            (1 - smooth(0.695, 0.77, progress % 1)),
    );
    river.style.setProperty(
      "--arrival",
      String(paused ? Number(atRest !== 0) * 0.82 : enter),
    );
    river.style.setProperty("--travel-fade", String(paused ? 0 : intro));
    hint.style.visibility = progress > 0.23 ? "hidden" : "visible";
    root.style.setProperty("--out", String(smooth(4.12, 4.32, progress)));
    root.style.setProperty(
      "--away",
      String(paused ? Number(atRest !== 0) : intro),
    );
    panels.forEach((panel, i) => {
      const d = progress - i;
      const room = rooms[i];
      if (room) {
        const value = paused
          ? Number(atRest === i)
          : smooth(-0.255, -0.015, d) * (1 - smooth(0.09, 0.25, d));
        if (value === 0 && panel.style.visibility === "hidden") return;
        panel.inert = value < 0.88;
        panel.style.visibility = value === 0 ? "hidden" : "visible";
        panel.style.opacity = String(smooth(0.02, 0.4, value));
        room.dataset.entry = String(value);
        room.style.setProperty("--inside", String(smooth(0.71, 0.99, value)));
        room.dispatchEvent(new Event("crossing"));
        return;
      }
      const amount = paused
        ? Number(i === atRest && progress < 4.35)
        : i === 0
          ? 1 - smooth(0.028, 0.245, progress)
          : smooth(-0.23, -0.052, d) * (1 - smooth(0.115, 0.246, d));
      const hidden = amount < 0.002;
      if (hidden && panel.style.visibility === "hidden") return;
      panel.inert = amount < 0.37;
      panel.style.visibility = hidden ? "hidden" : "visible";
      panel.style.opacity = String(amount);
      const z = 1 - amount;
      const direct = d < 0 ? -1 : 1;
      panel.style.transform = paused
        ? "none"
        : "translate3d(" +
          -z * direct * (i === 0 ? 22 : 8) +
          "%,0," +
          z * direct * 410 +
          "px) rotateY(" +
          z * direct * (i === 1 ? 28 : -12) +
          "deg)";
      panel.style.setProperty("--phase", String(paused ? 0 : z * direct));
    });
  };
}
