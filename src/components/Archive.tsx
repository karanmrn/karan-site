"use client";
import { useState } from "react";
import repos from "@/data/repositories.json";
import { Arrow, remember } from "./Contact";
import { githubLabs } from "@/data/work";
import { featured } from "@/data/featured";
import { site } from "@/lib/site";

const notes: Record<string, string> = {
  ...Object.fromEntries(
    githubLabs.flatMap((lab) =>
      lab.repos.map((repo) => [repo.name, repo.note]),
    ),
  ),
  ...Object.fromEntries(
    featured.map((project) => [project.name, project.summary]),
  ),
  firstmate: "My fork of Firstmate, a tool for coordinating coding agents.",
  "mac-studio-setup":
    "The scripts I use to set up a Mac Studio for development.",
  "karan-herdr-shortcut-setup":
    "My terminal layout, shortcuts and coding agent settings.",
  WorldKnowledge: "A linked collection of notes on AI, maths and computing.",
  "fleet-deck":
    "I built this dashboard to track token usage and costs across seven sources.",
  "pubmaxx-webmcp": "A Pubmaxxing night planner for the WebMCP Challenge.",
  "no-mistakes": "A project I’ve contributed to for reviewing code changes.",
  "grok-ship": "My fork of a workflow for Grok Bot.",
};
export function Archive() {
  const [search, query] = useState("");
  const [type, choose] = useState("All");
  const [limit, show] = useState(10);
  const matches = repos.filter(
    (repo) =>
      (type === "All" || repo.fork === (type === "Forks")) &&
      [repo.name, repo.language, notes[repo.name]]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  );
  return (
    <section className="archive">
      <div className="section-row">
        <h2>GitHub archive</h2>
        <a href={site.github + "?tab=repositories"}>
          GitHub <Arrow />
        </a>
      </div>
      <div className="filters">
        <input
          type="search"
          placeholder="Search by name or language"
          aria-label="Search repositories"
          value={search}
          onChange={(e) => {
            query(e.target.value);
            show(10);
          }}
        />
        <div>
          {["All", "Non-forks", "Forks"].map((t) => (
            <button
              key={t}
              aria-pressed={t === type}
              onClick={() => {
                choose(t);
                show(10);
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <p role="status">
        {matches.length} of {repos.length} public repositories · 13 Dec 2026
      </p>
      <ul>
        {matches.slice(0, limit).map((r) => (
          <li key={r.name}>
            <a
              href={site.github + "/" + r.name}
              onClick={() => remember(r.name)}
              rel="noreferrer"
              target="_blank"
            >
              <span>
                {r.name}
                {notes[r.name] && <small>{notes[r.name]}</small>}
              </span>
              <small>
                {[r.fork ? "Fork" : "", r.language].filter(Boolean).join(" · ")}
              </small>
              <Arrow />
            </a>
          </li>
        ))}
      </ul>
      {!matches.length && (
        <button
          className="outline-link"
          onClick={() => {
            query("");
            choose("All");
          }}
        >
          Clear filters
        </button>
      )}
      {limit < matches.length && (
        <button className="outline-link" onClick={() => show(limit + 20)}>
          Show more
        </button>
      )}
    </section>
  );
}
