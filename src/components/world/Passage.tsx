"use client";
import { type ComponentProps } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
// Let Next navigate immediately. The persistent river handles camera movement.
// A view-transition snapshot pauses the frames that the 3D scene needs.
export function usePassage() {
  const router = useRouter();
  return function travel(href: string) {
    const destination = new URL(href, location.href);
    // A visitor may have arrived via a deep link and then scrolled to a
    // different room. Save the visible stop before pushing the room URL.
    const stop = document.querySelector<HTMLElement>(
      "#voyage .stop:not([inert])",
    );
    if (stop && location.pathname === "/" && destination.pathname !== "/") {
      const hash = "#to-" + stop.id.slice(5);
      window.history.replaceState(null, "", hash);
    }
    router.push(href);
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
        : path === "/about" || path === "/x"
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
