"use client";
import { ProjectDemo } from "./ProjectDemo";
import { useWorld } from "./world/World";

import { useEffect, useRef } from "react";
import { featured, projectLink } from "@/data/featured";
import { Arrow, remember } from "./Contact";

export function Artwork({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className={"art " + name}>
      {name === "Pubmaxxing" ? (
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
      {featured.map((item) =>
        item.name === "Pubmaxxing" ? (
          <article key={item.name}>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="project"
            >
              <Artwork name={item.name} />
              <span className="project-name">
                {item.name} <Arrow />
              </span>
              <span>{item.summary}</span>
            </a>
          </article>
        ) : (
          <Project key={item.name} item={item} />
        ),
      )}
    </div>
  );
}
function Project({ item }: { item: (typeof featured)[number] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { ask } = useWorld();
  const href = projectLink(item.name);
  useEffect(() => {
    const sheet = ref.current!;
    const sync = () => {
      if (location.pathname + location.hash === href) {
        remember(item.name);
        if (!sheet.open) sheet.showModal();
      } else if (sheet.open) sheet.close();
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [href, item.name]);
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
        onClose={() => {
          if (location.pathname + location.hash === href) {
            window.history.replaceState(
              null,
              "",
              location.pathname + location.search,
            );
          }
        }}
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
          <ProjectDemo name={item.name} />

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
              <a
                className="outline-link"
                href={item.url + "/tree/master/skills/ci-failure-attribution"}
                target="_blank"
                rel="noreferrer"
              >
                Read the skill <Arrow />
              </a>
            )}
          </div>
        </div>
      </dialog>
    </article>
  );
}
