"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Contact, Arrow } from "./Contact";

const items = [
  ["Projects", "/projects"],
  ["Experience", "/resume"],
  ["Writing", "/writing"],
  ["About", "/about"],
];
export function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header
      className="masthead"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="frame topbar">
        <Link
          className="wordmark"
          href="/"
          aria-label="Karan home"
          onClick={() => setOpen(false)}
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
        <nav aria-label="Primary navigation" id="menu" data-open={open}>
          {items.map(([label, url]) => (
            <Link
              key={url}
              href={url}
              aria-current={path === url ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="actions">
          <Contact className="outline-link">
            Get in touch <Arrow />
          </Contact>
          <button
            className="hamburger"
            aria-label="Menu"
            aria-controls="menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <svg width="24" height="24" stroke="currentColor" strokeWidth="1.6">
              <path d={open ? "M4 4l16 16M20 4 4 20" : "M2 8h20M2 16h20"} />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
