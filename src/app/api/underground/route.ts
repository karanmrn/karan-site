type Repository = {
  name: string;
  private: boolean;
  owner: { login: string };
  fork: boolean;
  language: string | null;
  created_at: string;
  pushed_at: string;
};
export async function GET() {
  try {
    const repos = [];
    for (let page = 1; page <= 4; page++) {
      const res = await fetch(
        "https://api.github.com/users/karanmrn/repos?type=owner&sort=pushed&per_page=100&page=" +
          page,
        {
          headers: { "User-Agent": "karanszn-portfolio" },
          next: { revalidate: 1800 },
          signal: AbortSignal.timeout(3200),
        },
      );
      if (!res.ok) throw Error("Unavailable");
      const list: Repository[] = await res.json();
      for (const r of list) {
        if (
          r.private !== false ||
          r.owner?.login !== "karanmrn" ||
          !/^([\w-]|\.[\w-])[\w.-]*$/.test(r.name) ||
          !Number.isFinite(Date.parse(r.created_at))
        )
          continue;
        repos.push({
          name: r.name,
          language: r.language || "",
          year: new Date(r.created_at).getUTCFullYear(),
          fork: r.fork === true,
          pushed: r.pushed_at,
        });
      }
      if (list.length < 100) break;
    }
    if (repos.length)
      return Response.json(repos, {
        headers: { "Cache-Control": "public, max-age=600, s-maxage=1800" },
      });
  } catch {}
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "public, max-age=120" },
  });
}
