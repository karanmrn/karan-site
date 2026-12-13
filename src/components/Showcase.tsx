"use client";
import { Narrate } from "./world/World";
import Link from "next/link";
import { useRef } from "react";
import { featured } from "@/data/featured";
import { Arrow, Contact, remember } from "./Contact";

function Artwork({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className={"art " + name}>
      {name === "PubMaxx" ? (
        <>
          <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
            {Array.from({ length: 38 }, (_, i) => (
              <ellipse
                key={i}
                cx="46"
                cy="210"
                rx={70 + i * 10}
                ry={40 + i * 6}
                transform={"rotate(" + (-30 + i * 0.63) + " 100 100)"}
              />
            ))}
          </svg>
          <b>PUBMAXX</b>
        </>
      ) : name === "Evie" ? (
        <>
          <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
            {Array.from({ length: 45 }, (_, i) => (
              <path
                key={i}
                d={`M-10 144 Q80 ${60 + i * 3} 167 147 T290 ${75 + i * 2} T460 125`}
              />
            ))}
          </svg>
          <b>Evie</b>
        </>
      ) : (
        <b>
          <i>❯</i> kstack<span>_</span>
        </b>
      )}
    </span>
  );
}
export function Showcase() {
  return (
    <div className="gallery">
      {featured.map((item) => (
        <Project key={item.name} item={item} />
      ))}
    </div>
  );
}
function Project({ item }: { item: (typeof featured)[number] }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <article>
      <button
        className="project"
        aria-label={"Explore " + item.name}
        onClick={() => {
          remember(item.name);
          ref.current?.showModal();
        }}
      >
        <Artwork name={item.name} />
        <span className="project-name">
          {item.name} <Arrow />
        </span>
        <span>{item.summary}</span>
      </button>
      <dialog
        ref={ref}
        aria-label={item.name}
        onClose={() => window.speechSynthesis?.cancel()}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <div className="sheet">
          <form method="dialog">
            <button aria-label="Close">×</button>
          </form>
          <small>{item.category}</small>
          <h2>{item.name}</h2>
          <p>{item.detail}</p>
          <Narrate text={item.detail} />
          <div className="options">
            <a
              className="primary-link"
              href={item.url}
              target="_blank"
              rel="noreferrer"
            >
              {item.action} <Arrow />
            </a>
            <Link
              className="outline-link"
              href={item.name === "PubMaxx" ? "/pub" : "/os?app=lab"}
            >
              {item.name === "PubMaxx" ? "Enter the pub" : "Open the lab"}
            </Link>
            <Contact className="outline-link" subject={item.name}>
              Get in touch
            </Contact>
          </div>
        </div>
      </dialog>
    </article>
  );
}
