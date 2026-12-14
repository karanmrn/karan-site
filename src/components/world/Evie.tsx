"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useWorld, Narrate } from "./World";
import { answer } from "@/lib/answers";
import { Contact } from "../Contact";
export function Evie({ close }: { close: () => void }) {
  const path = usePathname();
  const { history, go } = useWorld();
  const [question, write] = useState(""),
    [result, show] = useState<ReturnType<typeof answer> | null>(null);
  const [mode, set] = useState("");
  async function send(q: string) {
    if (!q.trim() || mode === "Thinking locally…") return;
    const fallback = answer(q);
    show(fallback);
    write(q);
    if (path !== "/seasons")
      go(
        fallback.href === "/pub"
          ? 1
          : fallback.href === "/writing"
            ? 3
            : fallback.href === "/about"
              ? 4
              : fallback.href === "/seasons"
                ? 0
                : 2,
      );
    // Keep visitor questions in the browser on public deployments.
    if (!["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) {
      set("From the portfolio");
      return;
    }
    set("Thinking locally…");
    try {
      const data = await fetch("/api/evie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
        signal: AbortSignal.timeout(28000),
      }).then((r) => r.json());
      if (data.reply) {
        show({ ...fallback, text: data.reply });
        set("Local AI · Check the linked source");
        return;
      }
    } catch {}
    set("From the portfolio · Offline guide");
  }
  return (
    <div className="sheet">
      <form method="dialog">
        <button aria-label="Close">×</button>
      </form>
      <i className="orb" />
      <h2>Ask Evie</h2>
      <p>
        Ask about Karan’s work, projects or music. Evie uses Karan’s public
        profile notes.
      </p>
      <div className="options">
        {[
          "What is Pubmaxxing?",
          "How does Karan use agents?",
          "Show me his career",
          "What does he listen to?",
        ].map((s) => (
          <button key={s} className="chip" onClick={() => send(s)}>
            {s}
          </button>
        ))}
      </div>
      <form
        className="entry-field"
        onSubmit={(e) => {
          e.preventDefault();
          send(question);
        }}
      >
        <input
          maxLength={300}
          placeholder="Ask about Karan…"
          aria-label="Your question"
          value={question}
          onChange={(e) => write(e.target.value)}
        />
        <button disabled={!question.trim() || mode === "Thinking locally…"}>
          Ask ↗
        </button>
      </form>
      {result ? (
        <div aria-live="polite">
          <small>{mode}</small>
          <p>{result.text}</p>
          <Link onClick={close} className="route-link" href={result.href}>
            {result.name} ↗
          </Link>
          <Narrate text={result.text} />
        </div>
      ) : (
        <Link
          onClick={close}
          className="route-link"
          href={history.includes("pub") ? "/os" : "/pub"}
        >
          {history.includes("pub")
            ? "Next stop · Karan OS"
            : "Visit Pubmaxxing"}{" "}
          ↗
        </Link>
      )}
      <Contact className="copy">Contact Karan</Contact>
    </div>
  );
}
