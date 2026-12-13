"use client";
import { Passage as Link } from "./world/Passage";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Contact } from "./Contact";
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
    index = useRef<HTMLDialogElement>(null);
  const { ask, menu, radio, track } = useWorld();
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
                ask();
              }}
            >
              Ask Evie
            </button>
            <button
              onClick={() => {
                close();
                radio(track < 0 ? 0 : track);
              }}
            >
              Karan Radio
            </button>
            <button
              onClick={() => {
                close();
                menu();
              }}
            >
              City settings
            </button>
            <button
              onClick={() => {
                close();
                window.dispatchEvent(new Event("tour-open"));
              }}
            >
              City view
            </button>
          </div>
        </div>
      </dialog>
    </header>
  );
}
