import assert from "node:assert/strict";
import { GET } from "../src/app/api/now-playing/route.ts";
const original = globalThis.fetch;
const env = process.env;
try {
  process.env = {
    SHOW_SPOTIFY_PLAYBACK: "false",
    SPOTIFY_CLIENT_ID: "fixture",
    SPOTIFY_CLIENT_SECRET: "fixture",
    SPOTIFY_REFRESH_TOKEN: "fixture",
  };
  let calls = 0;
  const item = {
    id: "3aQ9MHkMeL7Yu7jpyF62xn",
    name: "Neverender",
    type: "track",
    artists: [{ name: "Justice" }],
    is_local: false,
  };
  globalThis.fetch = async (url) => {
    calls++;
    if (url.includes("api/token"))
      return Response.json({ access_token: "fixture", expires_in: 3000 });
    return Response.json({ is_playing: true, item });
  };
  assert.equal((await GET()).status, 204);
  assert.equal(calls, 0);
  process.env.SHOW_SPOTIFY_PLAYBACK = "true";
  assert.deepEqual(await (await GET()).json(), {
    id: item.id,
    title: item.name,
    artist: "Justice",
  });
  item.is_local = true;
  assert.equal((await GET()).status, 204);
  item.type = "episode";
  item.is_local = false;
  assert.equal((await GET()).status, 204);
  assert.equal(calls, 4);
  console.log("PASS owner opt-in and playback filtering");
} finally {
  process.env = env;
  globalThis.fetch = original;
}
