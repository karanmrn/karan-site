"use client";
import { useEffect, useState, useRef } from "react";
import { Contact } from "@/components/Contact";

type Speech = {
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onend: () => void;
  onerror: () => void;
  lang: string;
};
type VoiceConstructor = new () => Speech;
const stages = ["Brief", "Plan", "Prototype", "Review"];
export function usePrototype() {
  const [idea, set] = useState("A list of London pubs with a garden"),
    [step, show] = useState(0),
    [mode, change] = useState("List"),
    [brief, remember] = useState("");
  const [rows, edit] = useState<string[]>([]),
    [input, write] = useState(""),
    [votes, vote] = useState<Record<string, number>>({});
  return {
    idea,
    set,
    step,
    show,
    mode,
    change,
    brief,
    remember,
    rows,
    edit,
    input,
    write,
    votes,
    vote,
  };
}
export function Lab({
  prototype,
}: {
  prototype: ReturnType<typeof usePrototype>;
}) {
  const {
    idea,
    set,
    step,
    show,
    mode,
    change,
    brief,
    remember,
    rows,
    edit,
    input,
    write,
    votes,
    vote,
  } = prototype;
  const [status, report] = useState("");
  const count = (key: string) => (Object.hasOwn(votes, key) ? votes[key] : 0);
  const total = rows.reduce((sum, key) => sum + count(key), 0);
  const speech = useRef<Speech | null>(null);
  useEffect(() => () => speech.current?.abort(), []);
  function dictate() {
    if (speech.current) {
      speech.current.stop();
      return;
    }
    const w = window as Window & {
      SpeechRecognition?: VoiceConstructor;
      webkitSpeechRecognition?: VoiceConstructor;
    };
    const Voice = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Voice)
      return report("Voice input is unavailable here. Type your idea instead.");
    const mic = new Voice();
    speech.current = mic;
    mic.lang = "en-GB";
    mic.onresult = (e) => {
      set(e.results[0][0].transcript.slice(0, 120));
      report("Transcript ready");
    };
    mic.onerror = () =>
      report("Could not hear you. You can type the idea instead.");
    mic.onend = () => {
      speech.current = null;
      report((v) => (v === "Listening…" ? "Stopped" : v));
    };
    try {
      mic.start();
      report("Listening…");
    } catch {
      speech.current = null;
      report("Type your idea instead.");
    }
  }
  function plan() {
    if (idea.trim() === brief) {
      show(1);
      return;
    }
    remember(idea.trim());
    change(
      /vote|poll|choice|choose|decide/i.test(idea)
        ? "Poll"
        : /habit|task|check|todo/i.test(idea)
          ? "Checklist"
          : "List",
    );
    edit([]);
    vote({});
    write("");
    show(1);
  }
  function add() {
    const t = input.trim();
    if (!t || rows.includes(t)) return;
    edit([...rows, t]);
    write("");
  }
  return (
    <div className="split lab">
      <div className="list">
        {stages.map((name, i) => (
          <button
            key={name}
            disabled={i > step}
            onClick={() => show(i)}
            aria-pressed={step === i}
          >
            0{i + 1}　{name}
          </button>
        ))}
        <small>Local templates · Kept while you switch apps</small>
      </div>
      <div key={step} className="story">
        <span className="micro">
          {["Founder", "Planner", "Builder", "Reviewer"][step]} / Karan OS
        </span>
        <h2>
          {
            [
              "What would you build?",
              "Pick the first interaction.",
              idea,
              "Test your prototype.",
            ][step]
          }
        </h2>
        {step === 0 ? (
          <>
            <textarea
              className="field"
              aria-label="Your idea"
              value={idea}
              onChange={(e) => set(e.target.value)}
              maxLength={120}
            />
            <small>Voice input uses your browser’s speech service.</small>
            <p role="status">{status}</p>
            <div className="options">
              <button
                className="primary-link"
                disabled={!idea.trim()}
                onClick={plan}
              >
                Plan it →
              </button>
              <button className="chip" onClick={dictate}>
                {status === "Listening…" ? "Stop" : "Dictate"}
              </button>
            </div>
          </>
        ) : step === 1 ? (
          <>
            <p>{idea}</p>
            <div className="options">
              {["List", "Checklist", "Poll"].map((m) => (
                <button
                  key={m}
                  className="chip"
                  aria-pressed={mode === m}
                  onClick={() => {
                    if (m === mode) return;
                    change(m);
                    vote({});
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
            <p>
              {mode === "Poll"
                ? "Add choices and let people vote."
                : mode === "List"
                  ? "Collect suggestions and remove the ones you no longer need."
                  : "Add tasks and track completion."}
            </p>
            <button className="primary-link" onClick={() => show(2)}>
              Assemble prototype →
            </button>
          </>
        ) : step === 2 ? (
          <>
            <form
              className="entry-field"
              onSubmit={(e) => {
                e.preventDefault();
                add();
              }}
            >
              <input
                maxLength={80}
                aria-label="New item"
                placeholder={
                  "Add a " +
                  (mode === "Poll"
                    ? "choice"
                    : mode === "List"
                      ? "suggestion"
                      : "task")
                }
                value={input}
                onChange={(e) => write(e.target.value)}
              />
              <button disabled={!input.trim() || rows.includes(input.trim())}>
                + Add
              </button>
            </form>
            {rows.map((s) => (
              <div key={s} className="route-link">
                <span>{s}</span>
                {mode !== "List" && (
                  <button
                    className="chip"
                    onClick={() =>
                      vote({
                        ...votes,
                        [s]: mode === "Poll" ? count(s) + 1 : Number(!count(s)),
                      })
                    }
                  >
                    {mode === "Poll"
                      ? "Vote · " + count(s)
                      : count(s)
                        ? "✓ Done"
                        : "Mark done"}
                  </button>
                )}
                <button
                  aria-label={"Remove " + s}
                  onClick={() => {
                    edit(rows.filter((v) => v !== s));
                    vote({ ...votes, [s]: 0 });
                  }}
                >
                  ×
                </button>
              </div>
            ))}
            <div className="options">
              <button className="primary-link" onClick={() => show(3)}>
                Review →
              </button>
            </div>
          </>
        ) : (
          <>
            {mode === "Poll" && total > 0 && (
              <div className="tally">
                {rows.map((s) => (
                  <div key={s}>
                    <span>{s}</span>
                    <b>
                      {count(s)} · {Math.round((count(s) / total) * 100)}%
                    </b>
                    <progress aria-label={s} value={count(s)} max={total} />
                  </div>
                ))}
              </div>
            )}
            {mode === "Checklist" && rows.length > 0 && (
              <p>
                {total} of {rows.length} complete
              </p>
            )}
            <p>
              {rows.length} items · {mode}.{" "}
              {rows.length < (mode === "Poll" ? 2 : 1)
                ? "Add more items before testing."
                : mode !== "List" && !total
                  ? "Try a vote or tick an item to test the main action."
                  : "The main interaction has data. Next, test the empty state and try a duplicate."}
            </p>
            <p>
              Your draft stays in Karan OS while you switch apps. Reload to
              clear it.
            </p>
            <div className="options">
              <button className="chip" onClick={() => show(2)}>
                Edit prototype
              </button>
              <Contact
                className="primary-link"
                subject={"Building together · " + idea}
              >
                Talk to Karan
              </Contact>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
