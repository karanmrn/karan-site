"use client";
import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={down ? "M12 3v17m-7-7 7 7 7-7" : "M5 19 19 5M6 5h13v13"} />
    </svg>
  );
}
export function remember(topic: string) {
  try {
    sessionStorage.setItem("interest", topic);
  } catch {}
}
export function Contact({
  subject,
  children,
  className,
}: {
  subject?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const route = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  const [topic, setTopic] = useState("");
  const [selection, setSelection] = useState("");
  const [status, setStatus] = useState("");
  function open() {
    let suggested = subject;
    if (!suggested && route === "/resume") suggested = "A role on my team";
    if (!suggested && route.startsWith("/projects/"))
      suggested =
        "Your " + route.split("/").pop()?.replaceAll("-", " ") + " case study";
    if (!suggested && route.startsWith("/writing")) suggested = "Your writing";
    if (!suggested)
      try {
        suggested = sessionStorage.getItem("interest") || "";
      } catch {}
    setTopic(suggested || "");
    setSelection(suggested || "");
    setStatus("");
    ref.current?.showModal();
  }
  const options = Array.from(
    new Set(
      [
        topic,
        "A project together",
        "A role on my team",
        "Your writing",
        "Just saying hello",
      ].filter(Boolean),
    ),
  );
  return (
    <>
      <button className={className} onClick={open}>
        {children}
      </button>
      <dialog
        ref={ref}
        aria-label="Get in touch"
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <div className="sheet">
          <form method="dialog">
            <button aria-label="Close">×</button>
          </form>
          <h2>Get in touch</h2>
          <label>
            What’s on your mind?
            <select
              value={selection || "Just saying hello"}
              onChange={(e) => setSelection(e.target.value)}
            >
              {options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <a
            className="contact-link"
            href={
              "mailto:" +
              site.email +
              "?subject=" +
              encodeURIComponent(selection || "Just saying hello")
            }
          >
            {site.email} <Arrow />
          </a>
          <a
            className="contact-link"
            href={site.x}
            target="_blank"
            rel="noreferrer"
          >
            @karansznx on X <Arrow />
          </a>
          <button
            className="copy"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(site.email);
                setStatus("Email copied");
              } catch {
                setStatus("Select the address above to copy it.");
              }
            }}
            aria-live="polite"
          >
            {status || "Copy email address"}
          </button>
        </div>
      </dialog>
    </>
  );
}
