"use client";
import { type ComponentProps } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useWorld } from "./World";

// Keep the river live beneath the shared object while Next replaces the page.
// Only animate ordinary local navigation. Modified clicks stay native.
export function usePassage() {
  const router = useRouter();
  const { paused } = useWorld();
  return function travel(href: string) {
    const destination = new URL(href, location.href);
    // A visitor may have arrived via a deep link and then scrolled to a
    // different room. Save the visible stop before pushing the room URL.
    const stop = document.querySelector<HTMLElement>(
      "#voyage .stop:not([inert])",
    );
    if (stop && location.pathname === "/" && destination.pathname !== "/") {
      const hash = "#to-" + stop.id.slice(5);
      if (location.hash !== hash) window.history.replaceState(null, "", hash);
    }
    if (
      !document.startViewTransition ||
      paused ||
      destination.pathname === location.pathname
    ) {
      router.push(href);
      return;
    }
    const before = document.querySelector("main");
    const stage = document.getElementById("portfolio")!;
    const transition = document.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          function done() {
            observer.disconnect();
            clearTimeout(timer);
            resolve();
          }
          const timer = window.setTimeout(done, 1100);
          const observer = new MutationObserver(() => {
            if (
              document.querySelector("main") === before ||
              !document.querySelector("main h1")
            )
              return;
            observer.disconnect();
            const anchor = document.getElementById(destination.hash.slice(1));
            if (anchor) anchor.scrollIntoView({ behavior: "instant" });
            else window.scrollTo({ top: 0, behavior: "instant" });
            window.dispatchEvent(new Event("voyage"));
            requestAnimationFrame(() => requestAnimationFrame(done));
          });
          observer.observe(stage, { childList: true, subtree: true });
          router.push(href, { scroll: false });
        }),
    );
    // A second navigation can supersede a pending snapshot.
    void transition.ready.catch(() => {});
  };
}
type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };
export function Passage({ href, ...props }: Props) {
  const travel = usePassage();
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(e) => {
        if (
          href.startsWith("/") &&
          new URL(href, location.href).pathname !== location.pathname
        ) {
          e.preventDefault();
          travel(href);
        }
      }}
    />
  );
}

export function ReturnToRiver() {
  const path = usePathname();
  if (path === "/") return null;
  const stop =
    path === "/after-hours" || path === "/os" || path === "/pub"
      ? path.slice(1)
      : path.startsWith("/projects")
        ? "pub"
        : path === "/about"
          ? "x"
          : path === "/resume"
            ? "os"
            : path.startsWith("/writing")
              ? "after-hours"
              : "bridge";
  return (
    <Passage className="river-return" href={"/#to-" + stop}>
      ← Back to the Thames
    </Passage>
  );
}
