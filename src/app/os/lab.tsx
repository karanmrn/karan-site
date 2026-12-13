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
export function Lab() {
  const [idea, set] = useState("A list of London pubs with a garden"),
    [step, show] = useState(0),
    [mode, change] = useState("List"),
    [status, report] = useState("");
  const [rows, edit] = useState<string[]>([]),
    [input, write] = useState(""),
    [votes, vote] = useState<Record<string, number>>({});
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
        <small>Interactive simulation · local templates</small>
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
                        [s]:
                          mode === "Poll"
                            ? (votes[s] || 0) + 1
                            : Number(!votes[s]),
                      })
                    }
                  >
                    {mode === "Poll"
                      ? "Vote · " + (votes[s] || 0)
                      : votes[s]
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
            <p>
              {rows.length} items · {mode}.{" "}
              {rows.length < (mode === "Poll" ? 2 : 1)
                ? "Add more items before testing."
                : mode !== "List" && !Object.values(votes).some(Boolean)
                  ? "Try a vote or tick an item to test the main action."
                  : "The main interaction has data. Next, test the empty state and try a duplicate."}
            </p>
            <p>
              This demo resets when you close the app. It has no shared storage.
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
