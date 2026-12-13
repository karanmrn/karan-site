"use client";
import { useWorld } from "./world/World";
import Link from "next/link";
import { useRef } from "react";
import { featured } from "@/data/featured";
import { Arrow, remember } from "./Contact";

export function Artwork({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className={"art " + name}>
      {name === "PubMaxx" ? (
        <span className="crossing" />
      ) : name === "Evie" ? (
        <span className="evie-light">
          <i />
          <i />
          <i />
        </span>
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
  const { ask } = useWorld();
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
        <div className="sheet project-sheet">
          <Artwork name={item.name} />
          <form method="dialog">
            <button aria-label="Close">×</button>
          </form>
          <small>{item.category}</small>
          <h2>{item.name}</h2>
          <p>{item.detail}</p>

          <div className="options">
            <a
              className="primary-link"
              href={item.url}
              target="_blank"
              rel="noreferrer"
            >
              {item.action} <Arrow />
            </a>
            {item.name === "Evie" ? (
              <button
                className="outline-link"
                onClick={() => {
                  ref.current?.close();
                  ask();
                }}
              >
                Ask Evie
              </button>
            ) : (
              <Link
                className="outline-link"
                href={item.name === "PubMaxx" ? "/pub" : "/os?app=lab"}
              >
                {item.name === "PubMaxx" ? "Enter the pub" : "Open the lab"}
              </Link>
            )}
          </div>
        </div>
      </dialog>
    </article>
  );
}
