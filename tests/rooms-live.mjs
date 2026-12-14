import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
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
        {
          name: "river-check",
          year: 2026,
          pushed: new Date().toISOString(),
          fork: false,
          language: "Swift",
        },
      ],
    }),
  );
  await p.route("**/api/weekend?calendar", (r) =>
    r.fulfill({
      json: [
        {
          name: "British Grand Prix",
          start: "2026-07-05T14:00:00Z",
          past: true,
        },
      ],
    }),
  );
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
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    p.getByRole("link", { name: "Download CV (PDF)" }).click(),
  ]);
  assert.equal(download.suggestedFilename(), "Karan-Manoharan-CV.pdf");
  const cv = await readFile(await download.path());
  assert.equal(cv.subarray(0, 5).toString(), "%PDF-");
  // A generated summary can also be a valid PDF. Pin the reviewed attachment.
  assert.equal(
    createHash("sha256").update(cv).digest("hex"),
    "ff4c7d37f6c502b881aeccec205ff6500397ff004764ccc06284271f348588c4",
  );
  await p.getByRole("link", { name: /Early projects/ }).click();
  const heading = p.getByRole("heading", { name: "Early projects" });
  await heading.waitFor();
  await p.waitForFunction(() => {
    const y = document
      .getElementById("university-projects")
      ?.getBoundingClientRect().top;
    return y > innerHeight * 0.34 && y < innerHeight * 0.6;
  });
  assert.equal(await p.locator("#university-projects a").count(), 7);
  await p.goto(origin + "/projects#evie");
  await p.getByLabel("Remember a preference").fill("a quiet table");
  await p.getByText(/Next time I’ll look for a quiet table/).waitFor();
  await p.goto(origin + "/projects#kstack");
  await p.getByLabel(/also fails/).uncheck();
  await p.getByText(/Only this branch/).waitFor();
  await p.goto(origin + "/os?app=map");
  await p.getByRole("button", { name: "river-check" }).click();
  assert.equal(
    await p.locator(".transit .route-link a").getAttribute("href"),
    "https://github.com/karanmrn/river-check",
  );
  await p.goto(origin + "/os?app=terminal");
  await p.getByLabel("Terminal command").fill("box box");
  await p.getByLabel("Terminal command").press("Enter");
  await p.locator(".console a").click();
  await p.getByText("British Grand Prix").waitFor();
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
    "PASS mobile prices, CV, anchors, project demos, stations, terminal, calendar, vinyl and chapter title",
  );
} finally {
  await browser.close();
}
