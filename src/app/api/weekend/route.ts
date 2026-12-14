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
export async function GET() {
  const today = date.format(new Date());
  const headers = { "Cache-Control": "public, max-age=300, s-maxage=600" };
  try {
    const res = await fetch(
      "https://api.jolpi.ca/ergast/f1/" + today.slice(0, 4) + "/races/",
      { next: { revalidate: 21600 }, signal: AbortSignal.timeout(3500) },
    );
    if (res.ok) {
      const races: Weekend[] = (await res.json()).MRData.RaceTable.Races;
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
