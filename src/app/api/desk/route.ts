type Activity = {
  public: boolean;
  type: string;
  repo: { name: string };
  created_at: string;
  payload: { action?: string };
};
// Deliberately unauthenticated. Never forward branch names, commit messages,
// private events or untrusted markup to the laptop.
export async function GET() {
  try {
    const res = await fetch(
      "https://api.github.com/users/karanmrn/events/public?per_page=30",
      {
        headers: { "User-Agent": "karanszn-portfolio" },
        next: { revalidate: 600 },
        signal: AbortSignal.timeout(3500),
      },
    );
    if (res.ok) {
      const events: Activity[] = await res.json();
      const item = events
        .filter(
          (e) =>
            e?.public === true &&
            typeof e.repo?.name === "string" &&
            /^[\w.-]+\/[\w.-]+$/.test(e.repo.name) &&
            Number.isFinite(Date.parse(e.created_at)) &&
            (e.type === "PushEvent" ||
              (e.type === "ReleaseEvent" &&
                e.payload?.action === "published") ||
              (e.type === "PullRequestEvent" &&
                e.payload?.action === "opened")),
        )
        .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0];
      if (item)
        return Response.json(
          {
            repo: item.repo.name,
            action:
              item.type === "ReleaseEvent"
                ? "Released"
                : item.type === "PushEvent"
                  ? "Pushed"
                  : "Opened PR",
            date: item.created_at,
          },
          { headers: { "Cache-Control": "public, max-age=300, s-maxage=600" } },
        );
    }
  } catch {}
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "public, max-age=120" },
  });
}
