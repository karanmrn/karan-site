"use client";
import { useEffect, useState } from "react";
import { editions, pagesOf } from "@/data/press";
import Link from "next/link";

const account = "https://x.com/karansznx";
export function Press({ archive = false }: { archive?: boolean }) {
  const [issue, set] = useState(0),
    [page, flip] = useState(0);
  const [show, load] = useState(archive);
  const items = pagesOf(issue);
  const pages = items.length;
  const pair = issue === 3 && page === 0;
  const [id, caption, likes, date] = items[page];
  function choose(index: number, n: number) {
    set(index);
    flip(n);
    load(true);
    if (archive) {
      window.history.replaceState(null, "", "#" + (index + 1) + "-" + (n + 1));
      if (matchMedia("(max-width:820px)").matches) {
        const paper = document.querySelector(".press-room .cutting");
        if (paper && paper.getBoundingClientRect().top < 0)
          paper.scrollIntoView({ block: "center" });
      }
    }
  }
  useEffect(() => {
    if (!archive) return;
    function restore() {
      const [index, n] = location.hash
        .slice(1)
        .split("-")
        .map((x) => Number(x) - 1);
      if (editions[index] && pagesOf(index)[n]) {
        set(index);
        flip(n);
      }
    }
    const frame = requestAnimationFrame(restore);
    window.addEventListener("hashchange", restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", restore);
    };
  }, [archive]);
  useEffect(() => {
    if (!archive) return;
    function arrows(e: KeyboardEvent) {
      if (
        document.querySelector("dialog[open]") ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        choose(
          issue,
          (page + pages + (e.key === "ArrowRight" ? 1 : -1)) % pages,
        );
      }
    }
    window.addEventListener("keydown", arrows);
    return () => window.removeEventListener("keydown", arrows);
  });
  const original = account + "/status/" + id;

  useEffect(() => {
    const trigger = document.getElementById("to-x");
    if (!trigger) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load(true);
          observer.disconnect();
        }
      },
      { rootMargin: "125% 0px" },
    );
    observer.observe(trigger);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div className="stories">
        <a className="byline" href={account} rel="noreferrer" target="_blank">
          @karansznx ↗
        </a>
        {archive ? (
          <h1>X</h1>
        ) : (
          <h2>
            <Link href="/x">
              In the <em>replies.</em>
            </Link>
          </h2>
        )}
        <div className="issues">
          {editions.map(({ name }, n) => (
            <button
              key={name}
              aria-pressed={issue === n}
              onClick={() => choose(n, 0)}
            >
              {name}
            </button>
          ))}
        </div>
        {archive ? (
          <div className="paper-list">
            {items.map(([pid, text, count, when], i) => (
              <button
                key={pid}
                aria-pressed={page === i}
                onClick={() => choose(issue, i)}
              >
                <span>
                  {issue === 3 && i === 0 ? "2020 in two posts" : text}
                </span>
                <small>
                  {issue === 3 && i === 0 ? "January & June" : when}
                </small>
                <b>{issue === 3 && i === 0 ? "↗" : "♡ " + count}</b>
              </button>
            ))}
          </div>
        ) : (
          <>
            {" "}
            <div aria-live="polite" className="snippet">
              <p>{pair ? "January and June, five months apart." : caption}</p>
              {!pair && (
                <a target="_blank" rel="noreferrer" href={original}>
                  {date}　♡ {likes}　View on X ↗
                </a>
              )}
            </div>
            <div className="flip">
              <button
                aria-label="Previous post"
                onClick={() => flip((page + pages - 1) % pages)}
              >
                ←
              </button>
              <span>
                {page + 1} / {pages}
              </span>
              <button
                aria-label="Next post"
                onClick={() => flip((page + 1) % pages)}
              >
                →
              </button>
            </div>
          </>
        )}
        <small>Selected posts · Likes on 13 Dec 2026</small>
      </div>
      <div className="cutting">
        <div className="broadsheet" key={issue + "-" + page}>
          <header>
            <span>London</span>
            <b>The Evening SZN</b>
            <span>Free</span>
          </header>
          {pair ? (
            <div className="pair">
              <b>2020 in two posts</b>
              {editions[3].items.slice(0, 2).map(([pid, copy, , when]) => (
                <a
                  key={pid}
                  href={account + "/status/" + pid}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{when} ↗</span>
                  {copy}
                </a>
              ))}
            </div>
          ) : show ? (
            <div className="paper-window">
              <iframe
                key={id}
                title={"Original X post by Karan, " + date}
                src={
                  "https://platform.twitter.com/embed/Tweet.html?dnt=true&theme=light&conversation=none&id=" +
                  id
                }
              />
            </div>
          ) : (
            <a className="paper-link" href={original}>
              @karansznx
            </a>
          )}
          <a
            className="paper-link"
            href={pair ? account : original}
            target="_blank"
            rel="noreferrer"
          >
            {pair ? "@karansznx" : "Full post and replies"} ↗
          </a>
        </div>
      </div>
    </>
  );
}
