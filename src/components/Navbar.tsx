"use client";
import { Passage as Link } from "./world/Passage";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Contact } from "./Contact";
import { useWorld } from "./world/World";

import { setMode } from "./world/theme";
const links = [
  ["Seasons", "/seasons"],
  ["Karan OS", "/os"],
  ["After Hours", "/after-hours"],
  ["Projects", "/projects"],
  ["Experience", "/resume"],
  ["X", "/x"],
];
export function Navbar() {
  const path = usePathname(),
    index = useRef<HTMLDialogElement>(null);
  const { menu, daylight } = useWorld();
  const close = () => index.current?.close();
  return (
    <header className="masthead">
      <div className="frame topbar">
        <Link
          className="wordmark"
          href="/"
          aria-label="Karan home"
          onClick={() => {
            if (path === "/") window.scrollTo({ top: 0, behavior: "instant" });
          }}
        >
          <svg
            width="34"
            height="32"
            viewBox="0 0 34 32"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M1 2h7v28H1zM10 16 22 2h9L19 16l12 14h-9z" />
            <circle cx="29" cy="16" r="3.4" fill="var(--mint)" />
          </svg>
          karanszn
        </Link>

        <button
          className="theme-toggle"
          aria-label={daylight ? "Switch to dark mode" : "Switch to light mode"}
          onClick={() => setMode(daylight ? "dark" : "light")}
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <g className="sun">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.45 1.45m11.1 11.1L19 19M5 19l1.45-1.45m11.1-11.1L19 5" />
            </g>
            <path
              className="moon"
              d="M20.8 14.2A9.2 9.2 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z"
            />
          </svg>
        </button>
        <button
          className="open-index"
          onClick={() => index.current?.showModal()}
          aria-haspopup="dialog"
        >
          Menu <i aria-hidden="true" />
        </button>
      </div>
      <dialog
        ref={index}
        className="directory"
        aria-label="London menu"
        onClick={(e) => {
          if (e.target === index.current) close();
        }}
      >
        <div className="directory-page">
          <form method="dialog">
            <button aria-label="Close menu">×</button>
          </form>
          <small>karanszn　/　London</small>
          <nav aria-label="Destinations">
            {links.map(([name, url]) => (
              <Link
                key={url}
                onClick={close}
                aria-current={path === url ? "page" : undefined}
                href={url}
              >
                {name}
              </Link>
            ))}
          </nav>
          <div className="utilities">
            <Contact>Get in touch ↗</Contact>
            <button
              onClick={() => {
                close();
                menu();
              }}
            >
              City settings
            </button>
          </div>
        </div>
      </dialog>
    </header>
  );
}
