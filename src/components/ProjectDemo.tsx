"use client";
import { useState } from "react";

export function ProjectDemo({ name }: { name: string }) {
  const [memory, write] = useState("a pub with a garden");
  const [baseFails, setBase] = useState(true);
  const [same, setSame] = useState(true);
  if (name === "Evie")
    return (
      <section className="sample">
        <small>Memory demo · In this window only</small>
        <label>
          Remember that I like
          <input
            value={memory}
            aria-label="Remember a preference"
            placeholder="a quiet table"
            maxLength={60}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <output aria-live="polite">
          {memory.trim()
            ? "Next time I’ll look for " + memory.trim() + "."
            : "Type a preference to see what Evie would remember."}
        </output>
      </section>
    );
  return (
    <section className="sample">
      <small>Example · A failing scroll test</small>
      <label>
        <input
          type="checkbox"
          checked={baseFails}
          onChange={(e) => setBase(e.target.checked)}
        />
        The test also fails on main
      </label>
      <label>
        <input
          type="checkbox"
          checked={same}
          disabled={!baseFails}
          onChange={(e) => setSame(e.target.checked)}
        />
        Both runs report the same error
      </label>
      <output aria-live="polite">
        {!baseFails
          ? "Only this branch failed. Check the change first."
          : same
            ? "Likely pre-existing. Reproduce it on main before changing the scroll code."
            : "Different errors. Investigate the branch failure separately."}
      </output>
    </section>
  );
}
