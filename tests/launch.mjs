import assert from "node:assert/strict";
import { music } from "../src/data/music.ts";

const base = "http://127.0.0.1:" + (process.env.PORT || 3480);
const urls = [
  ...(await (await fetch(base + "/sitemap.xml")).text()).matchAll(
    /<loc>([^<]+)<\/loc>/g,
  ),
].map((match) => new URL(match[1]));
assert.ok(urls.length > 10);
const failures = [],
  images = new Set();
for (const url of urls) {
  const html = await (await fetch(base + url.pathname)).text();
  if (html.includes("university-projects"))
    failures.push("Obsolete university section or link on " + url.pathname);
  if (url.pathname === "/resume" && !html.includes('id="education"'))
    failures.push("Missing Education destination for Seasons");
  if (
    !html.includes(
      'property="og:url" content="' + url.href.replace(/\/$/, "") + '"',
    )
  )
    failures.push("Wrong sharing URL " + url.pathname);
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  if (!image || images.has(image))
    failures.push("Missing or duplicate image for " + url.pathname);
  if (image) {
    const response = await fetch(base + new URL(image).pathname);
    assert.equal(response.status, 200);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.deepEqual(
      [bytes.readUInt32BE(16), bytes.readUInt32BE(20)],
      [1200, 630],
    );
  }
  images.add(image);
}
if (music.some((item) => new URL(item.url).search))
  failures.push("Tracking query in Spotify links");
assert.deepEqual(failures, []);
console.log("Verified links and previews for", urls.length, "routes");
