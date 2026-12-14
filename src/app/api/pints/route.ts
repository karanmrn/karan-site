// Read the same public shortlist shown on the Pubmaxxing homepage. If its
// layout changes, leave the board blank rather than guessing a price.
export async function GET() {
  try {
    const response = await fetch("https://pubmaxxing.com/", {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(3500),
    });
    if (response.ok) {
      const html = await response.text();
      const rows: { pub: string; drink: string; price: string }[] = [];
      const seen = new Set<string>();
      const clean = (s: string) =>
        s
          .replace(/&amp;/g, "&")
          .replace(/&#x27;|&#39;/g, "’")
          .trim();
      for (const block of html.matchAll(
        /<li class="dpPubRow">([\s\S]*?)<\/li>/g,
      )) {
        const row = block[1].replaceAll("<!-- -->", "");
        const listing = row.match(
          /<a href="\/map\?sel=(venue-[\w-]+)">([^<>]{1,90})<\/a>/,
        );
        if (!listing || seen.has(listing[1])) continue;
        const pub = listing[2];
        const drink = row.match(/<span>([^<>·]{1,60}) · /)?.[1];
        const price = row.match(
          /<span class="dpRowPrice">(£\d{1,2}\.\d\d)<\/span>/,
        )?.[1];
        if (!pub || !drink || !price || Number(price.slice(1)) <= 0) continue;
        seen.add(listing[1]);
        rows.push({ pub: clean(pub), drink: clean(drink), price });
        if (rows.length === 3) break;
      }
      if (rows.length)
        return Response.json(rows, {
          headers: { "Cache-Control": "public, max-age=300, s-maxage=1800" },
        });
    }
  } catch {}
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "public, max-age=90" },
  });
}
