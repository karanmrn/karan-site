import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:" + (process.env.PORT || 3480);
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(6500);
  await p.route("**/api/pints", (r) =>
    r.fulfill({ json: [{ pub: "Test tavern", drink: "IPA", price: "£4.50" }] }),
  );
  await p.route("**/api/underground", (r) =>
    r.fulfill({
      json: [
        ...Array.from({ length: 7 }, (_, index) => ({
          name: index === 0 ? "river-check" : "station-" + index,
          year: 2026,
          fork: false,
          language: "Swift",
        })),
        { name: "search-only", year: 2026, fork: true, language: "TypeScript" },
      ],
    }),
  );
  let calendarRequested = false;
  p.on("request", (r) => {
    if (r.url().includes("/api/weekend?calendar")) calendarRequested = true;
  });
  await p.route("**/api/now-playing", (r) => r.fulfill({ status: 204 }));
  await p.goto(origin);
  await p
    .getByText("First principles, full AI psychosis.", { exact: true })
    .waitFor();
  await p.goto(origin + "/pub");
  await p
    .getByText(/Listed pints.*Test tavern.*£4.50/)
    .waitFor({ state: "attached" });
  await p.goto(origin + "/resume");
  assert.equal(
    await p.locator('main a[download], main a[href$=".pdf"]').count(),
    0,
  );
  assert.equal(
    (await p.request.get(origin + "/Karan-Manoharan-CV.pdf")).status(),
    404,
  );
  assert.equal(await p.locator('[href*="university-projects"]').count(), 0);
  await p.goto(origin + "/seasons#4");
  await p.getByRole("link", { name: "See my education" }).click();
  await p.waitForURL("**/resume#education");
  await p.waitForFunction(() => {
    const heading = document
      .querySelector("#education h2")
      ?.getBoundingClientRect();
    return (
      heading &&
      heading.top > innerHeight * 0.34 &&
      heading.bottom < innerHeight
    );
  });
  await p.goto(origin + "/projects");
  assert.equal(await p.locator(".gallery article").count(), 3);
  assert.deepEqual(
    await p
      .locator("main > section")
      .evaluateAll((nodes) => nodes.map((n) => n.id)),
    ["open-source", "contributions"],
  );
  for (const project of ["Evie", "kstack"]) {
    await p.getByRole("button", { name: "Explore " + project }).click();
    const dialog = p.getByRole("dialog", { name: project });
    await dialog.getByRole("link", { name: /View on GitHub/ }).waitFor();
    assert.equal(await dialog.locator("input,output,.sample").count(), 0);
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
  }
  await p.goto(origin + "/os?app=map");
  const map = p.locator(".transit");
  const station = map.getByRole("link", { name: /river-check/ });
  await station.waitFor();
  assert.equal(
    await station.getAttribute("href"),
    "https://github.com/karanmrn/river-check",
  );
  assert.equal(await map.getByRole("link").count(), 6);
  assert.ok(await map.evaluate((el) => el.scrollWidth <= el.clientWidth));
  await p.getByLabel("Find a station").fill("search-only");
  await map.getByRole("link", { name: /search-only/ }).waitFor();
  assert.equal(await map.getByRole("link").count(), 1);
  await p.goto(origin + "/os?app=terminal");
  await p.getByLabel("Terminal command").fill("box box");
  await p.getByLabel("Terminal command").press("Enter");
  await p.locator(".console a").click();
  await p.getByLabel("Pit lap").waitFor();
  assert.equal(await p.locator(".race-dates").count(), 0);
  assert.equal(calendarRequested, false);
  await p.goto(origin + "/after-hours?mode=radio");
  await p.waitForFunction(() => localStorage.getItem("szn:vinyl") === "1");
  await p.reload();
  await p.waitForFunction(() => localStorage.getItem("szn:vinyl") === "2");
  await p.getByText(/On the turntable.*Carry Me Ohio/).waitFor();
  await p.goto(origin + "/seasons#5");
  await p.getByRole("heading", { name: /50 million/ }).waitFor();
  await p.evaluate(() => document.fonts.ready);
  const overlap = await p.evaluate(() => {
    const stamp = document
      .querySelector(".chapter .stamp")
      .getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(
      document.querySelector(".chapter h1 span[aria-hidden=false]"),
    );
    return [...range.getClientRects()].some(
      (r) => r.right > stamp.left && r.top < stamp.bottom,
    );
  });
  assert.equal(overlap, false, "The postmark covers the title");
  assert.deepEqual(errors, []);
  console.log(
    "PASS mobile prices, no CV download, education, minimal projects, stations, pit strategy, vinyl and chapter title",
  );
} finally {
  await browser.close();
}
