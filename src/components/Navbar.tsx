"use client";
import { Passage as Link } from "./world/Passage";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Contact, Arrow } from "./Contact";
import { useWorld } from "./world/World";

const links = [
  ["Seasons", "/seasons"],
  ["Karan OS", "/os"],
  ["After Hours", "/after-hours"],
  ["Projects", "/projects"],
  ["Experience", "/resume"],
  ["Writing", "/writing"],
  ["About", "/about"],
  ["PubMaxx Arms", "/pub"],
  ["On X", "/#to-x"],
];
export function Navbar() {
  const path = usePathname(),
    [open, set] = useState(false);
  const { ask, menu, track, radio, wire, scan } = useWorld();
  return (
    <header
      className="masthead"
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <div className="frame topbar">
        <Link
          className="wordmark"
          href="/"
          aria-label="Karan home"
          onClick={() => set(false)}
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
        <nav id="menu" aria-label="Primary navigation" data-open={open}>
          {links.map(([label, url]) => (
            <Link
              key={url}
              href={url}
              aria-current={path === url ? "page" : undefined}
              onClick={() => set(false)}
            >
              {label}
            </Link>
          ))}
          <button
            className="more-nav"
            onClick={() => set(!open)}
            aria-expanded={open}
          >
            Index {open ? "−" : "+"}
          </button>
          <button
            className="mobile-menu"
            onClick={() => {
              set(false);
              menu();
            }}
          >
            City settings
          </button>
        </nav>
        <div className="actions">
          <button
            className="ask"
            title="Ask Evie (?)"
            aria-label="Ask Evie"
            onClick={ask}
          >
            <i className="orb" />
            <span>Evie</span>
          </button>
          <button
            className="tuner"
            title="Karan Radio"
            aria-label="Karan Radio"
            onClick={() => radio(track < 0 ? 0 : track)}
          >
            {[7, 15, 21, 11, 16, 7].map((v, i) => (
              <i key={i} style={{ height: v }} />
            ))}
          </button>
          <button
            className="weather"
            onClick={menu}
            title="Routes, weather and X-ray"
            aria-label="City settings"
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.5"
            >
              <path d="M2 6h5m4 0h11M2 12h12m4 0h4M2 18h3m4 0h13" />
              <circle cx="9" cy="6" r="2" />
              <circle cx="16" cy="12" r="2" />
              <circle cx="7" cy="18" r="2" />
            </svg>
          </button>
          <Contact className="outline-link">
            Get in touch <Arrow />
          </Contact>
          <button
            className="hamburger"
            aria-label="Menu"
            aria-controls="menu"
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            <svg width="24" height="24" stroke="currentColor" strokeWidth="1.6">
              <path d={open ? "M4 4l16 16M20 4 4 20" : "M2 8h20M2 16h20"} />
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <button
          className="dismiss"
          aria-label="Close menu"
          onClick={() => set(false)}
        />
      )}
      {wire && (
        <button className="wire-tag" onClick={() => scan(false)}>
          X-ray on · Close ×
        </button>
      )}
    </header>
  );
}
