import assert from "node:assert/strict";
import { GET as pints } from "../src/app/api/pints/route.ts";
import { GET as stations } from "../src/app/api/underground/route.ts";
const original = globalThis.fetch;
try {
  const row =
    '<li class="dpPubRow"><div><strong><a href="/map?sel=venue-a">Crown &amp; Rose</a></strong><span>IPA<!-- --> · <!-- -->Hackney</span></div><span class="dpRowPrice">£4.50</span></li>';
  globalThis.fetch = async () =>
    new Response(
      row + row + row.replace("4.50", "0.00") + row.replace("£4.50", "ask"),
    );
  assert.deepEqual(await (await pints()).json(), [
    { pub: "Crown & Rose", drink: "IPA", price: "£4.50" },
  ]);
  const repo = {
    name: "demo",
    private: false,
    owner: { login: "karanmrn" },
    fork: false,
    language: "Swift",
    created_at: "2026-08-05T12:00:00Z",
    pushed_at: "2026-12-12T14:00:00Z",
  };
  globalThis.fetch = async () =>
    Response.json([
      repo,
      { ...repo, name: "secret", private: true },
      { ...repo, name: "../other" },
    ]);
  const data = await (await stations()).json();
  assert.deepEqual(
    data.map((r) => r.name),
    ["demo"],
  );
  globalThis.fetch = async () => {
    throw Error("offline");
  };
  for (const get of [pints, stations]) assert.equal((await get()).status, 204);
  console.log(
    "PASS pub listing validation, public repositories and offline responses",
  );
} finally {
  globalThis.fetch = original;
}

const { frameBudget } = await import("../src/lib/motion.ts");
const budget = frameBudget("river");
let frame = 10,
  changes = 0;
for (const gap of [16, 40, 40, 40]) {
  for (let i = 0; i < 37; i++) if (budget((frame += gap))) changes++;
  if (gap === 16) assert.equal(changes, 0);
}
assert.equal(changes, 2);
const { POST } = await import("../src/app/api/motion/route.ts");
async function send(data) {
  const body = JSON.stringify(data);
  return POST(
    new Request("http://localhost/api/motion", {
      method: "POST",
      body,
      headers: {
        "sec-fetch-site": "same-origin",
        "content-length": String(body.length),
      },
    }),
  );
}
assert.equal(
  (await send({ river: { frames: 56, slow: 6, stalls: 2 } })).status,
  204,
);
assert.equal(
  (await send({ arbitrary: { frames: 1, slow: 0, stalls: 0 } })).status,
  400,
);
assert.equal(
  (await send({ os: { frames: 1, slow: 3, stalls: 2 } })).status,
  400,
);
console.log("PASS sustained frame pressure and bounded sample data");
