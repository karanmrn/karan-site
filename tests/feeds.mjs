// Run with Node 24 or newer. No API calls, credentials or live race required.
import assert from "node:assert/strict";
import { GET as weekend } from "../src/app/api/weekend/route.ts";
import { GET as desk } from "../src/app/api/desk/route.ts";
import { mock } from "node:test";
const original = globalThis.fetch;
try {
  let result;
  globalThis.fetch = async () => Response.json(result);
  const date = "2026-07-05T12:45:00Z";
  result = [
    {
      public: false,
      type: "PushEvent",
      repo: { name: "private/one" },
      created_at: date,
    },
    {
      public: true,
      type: "PushEvent",
      repo: { name: "user/older" },
      created_at: "2026-06-12T14:00:00Z",
    },
    {
      public: true,
      type: "PullRequestEvent",
      payload: { action: "opened", title: "private draft content" },
      repo: { name: "user/latest" },
      created_at: date,
    },
  ];
  assert.deepEqual(await (await desk()).json(), {
    action: "Opened PR",
    repo: "user/latest",
    date,
  });
  result = {
    MRData: {
      RaceTable: {
        Races: [
          {
            raceName: "British Grand Prix",
            FirstPractice: { date: "2026-07-03", time: "11:30:00Z" },
            date: "2026-07-05",
            time: "14:00:00Z",
          },
        ],
      },
    },
  };
  mock.timers.enable({
    apis: ["Date"],
    now: Date.parse("2026-07-02T21:00:00Z"),
  });
  assert.equal((await weekend()).status, 204);
  for (const when of ["2026-07-02T23:01:00Z", "2026-07-05T22:59:00Z"]) {
    mock.timers.setTime(Date.parse(when));
    assert.deepEqual(await (await weekend()).json(), {
      name: "British Grand Prix",
      start: "15:00",
    });
  }
  mock.timers.setTime(Date.parse("2026-07-05T23:01:00Z"));
  assert.equal((await weekend()).status, 204);
  globalThis.fetch = async () => {
    throw Error("offline");
  };
  assert.equal((await desk()).status, 204);
  assert.equal((await weekend()).status, 204);
  console.log(
    "PASS public event filtering, London race dates, BST and offline behaviour",
  );
} finally {
  mock.timers.reset();
  globalThis.fetch = original;
}
