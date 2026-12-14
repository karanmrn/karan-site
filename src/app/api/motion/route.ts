const views = ["river", "os", "after-hours", "pub", "seasons"];
export async function POST(request: Request) {
  const reject = () => new Response(null, { status: 400 });
  if (
    request.headers.get("sec-fetch-site") !== "same-origin" ||
    Number(request.headers.get("content-length") ?? Infinity) > 640
  )
    return reject();
  try {
    const input = await request.json();
    const report: Record<string, number[]> = {};
    for (const [view, value] of Object.entries(input)) {
      if (!views.includes(view)) return reject();
      const { frames, slow, stalls } = value as Record<string, number>;
      if (
        ![frames, slow, stalls].every(Number.isSafeInteger) ||
        stalls < 0 ||
        slow < stalls ||
        frames < slow ||
        frames > 10000000
      )
        return reject();
      report[view] = [frames, slow, stalls];
    }
    if (Object.keys(report).length) console.info("motion", report);
    return new Response(null, { status: 204 });
  } catch {
    return reject();
  }
}
