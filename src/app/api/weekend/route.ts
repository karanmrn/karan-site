type Session = { date: string; time: string };
type Weekend = Session & { raceName: string; FirstPractice?: Session };
const london = { timeZone: "Europe/London" };
const date = new Intl.DateTimeFormat("sv-SE", london);
const time = new Intl.DateTimeFormat("en-GB", {
  ...london,
  hour: "2-digit",
  minute: "2-digit",
});
function start(session: Session) {
  return new Date(session.date + "T" + session.time);
}
export async function GET(request?: Request) {
  const today = date.format(new Date());
  const headers = { "Cache-Control": "public, max-age=300, s-maxage=600" };
  try {
    const res = await fetch(
      "https://api.jolpi.ca/ergast/f1/" + today.slice(0, 4) + "/races/",
      { next: { revalidate: 21600 }, signal: AbortSignal.timeout(3500) },
    );
    if (res.ok) {
      const races: Weekend[] = (await res.json()).MRData.RaceTable.Races;
      if (request && new URL(request.url).searchParams.has("calendar")) {
        let upcoming = races.filter((r) => start(r).getTime() >= Date.now());
        if (!upcoming.length) {
          try {
            const future = await fetch(
              "https://api.jolpi.ca/ergast/f1/" +
                (Number(today.slice(0, 4)) + 1) +
                "/races/",
              {
                next: { revalidate: 21600 },
                signal: AbortSignal.timeout(3500),
              },
            );
            if (future.ok)
              upcoming = (await future.json()).MRData.RaceTable.Races;
          } catch {
            /* Use the last races until next year is published. */
          }
        }
        return Response.json(
          (upcoming.length ? upcoming : races.slice(-3))
            .filter((r) => Number.isFinite(start(r).getTime()))
            .slice(0, 3)
            .map((r) => ({
              name: r.raceName,
              start: start(r).toISOString(),
              past: start(r).getTime() < Date.now(),
            })),
          { headers },
        );
      }
      const race = races.find(
        (r) =>
          r.FirstPractice &&
          date.format(start(r.FirstPractice)) <= today &&
          date.format(start(r)) >= today,
      );
      if (race)
        return Response.json(
          { name: race.raceName, start: time.format(start(race)) },
          { headers },
        );
    }
  } catch {}
  return new Response(null, { status: 204, headers });
}
