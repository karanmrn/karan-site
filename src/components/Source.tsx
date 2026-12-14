import { Arrow } from "./Contact";
const repos = [
  ["kstack", "Skills for coding agents", "karanmrn/kstack"],
  [
    "Fleet Deck",
    "A local dashboard for token use and costs",
    "karanmrn/fleet-deck",
  ],
  [
    "Mac Studio setup",
    "My terminal and agent setup",
    "karanmrn/mac-studio-setup",
  ],
];
const contributions = [
  [
    "Firstmate",
    "Make process tests portable on macOS",
    "kunchenguid/firstmate/pull/8217",
  ],
  [
    "no-mistakes",
    "Continue an incomplete review in the same run",
    "kunchenguid/no-mistakes/pull/1490",
  ],
  [
    "no-mistakes",
    "Limit prompt size and check that tests finish",
    "kunchenguid/no-mistakes/pull/1449",
  ],
];
export function Source({ merged = false }: { merged?: boolean }) {
  return (
    <div className="source-list">
      <h2>{merged ? "Contributions" : "Open source"}</h2>
      {(merged ? contributions : repos).map(([title, text, path]) => (
        <a
          key={path}
          href={"https://github.com/" + path}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg
            viewBox="0 0 24 24"
            width="23"
            height="23"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {merged ? (
              <>
                <circle cx="6" cy="5" r="2.5" />
                <circle cx="6" cy="19" r="2.5" />
                <circle cx="18" cy="13" r="2.5" />
                <path d="M6 7.5v9M8 6c3 0 2 7 7.5 7" />
              </>
            ) : (
              <path d="M5 4v16m0-15a2 2 0 012-2h12v18H7a2 2 0 010-4h12M9 7v5l2-2 2 2V7z" />
            )}
          </svg>
          <span>
            <b>
              {title}
              {merged && <small> #{path.split("/").at(-1)} · Merged</small>}
            </b>
            <span>{text}</span>
          </span>
          <Arrow />
        </a>
      ))}
    </div>
  );
}
