import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const origin = "http://127.0.0.1:" + (process.env.PORT || 3480);
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(5000);
  let release;
  const ready = new Promise((resolve) => (release = resolve));
  let count = 0;
  const now = Math.floor(Date.now() / 1000);
  const sample = {
    time: now,
    temperature: 7.6,
    cloud: 96,
    code: 63,
    precipitation: 0.7,
    wind: 20,
    direction: 250,
    visibility: 4700,
    sunrise: now - 18000,
    sunset: now + 18000,
  };
  await p.route("**/api/weather", async (route) => {
    count++;
    await ready;
    await route.fulfill({ json: sample });
  });
  await p.goto(origin);
  const canvas = p.locator(".river canvas[data-ready=true]");
  await canvas.waitFor();
  const river = await canvas.elementHandle();
  await p.waitForFunction(
    () => document.querySelector(".river").dataset.paused === "true",
  );
  release();
  await p
    .locator(".place")
    .getByText(/8°C.*Rain/i)
    .waitFor();
  assert.equal(count, 1);
  const button = (name) => p.getByRole("button", { name, exact: true });
  await button("Menu").click();
  await button("City settings").click();
  await button("Golden hour").click();
  await button("Close").click();
  await p.locator(".place").getByText(/8°C/).waitFor({ state: "hidden" });
  assert.ok(await river.evaluate((el) => el.isConnected));
  await p.reload();
  await canvas.waitFor();
  await p.waitForTimeout(700);
  assert.equal(count, 1, "Manual preset requested weather");
  await button("Menu").click();
  await button("City settings").click();
  await button("Live London").click();
  await button("Close").click();
  await p
    .locator(".place")
    .getByText(/8°C.*Rain/i)
    .waitFor();
  await p.close();
  for (const failure of ["offline", "stale", "invalid"]) {
    const page = await browser.newPage();
    let tested = false;
    await page.route("**/api/weather", (r) => {
      tested = true;
      return failure === "offline"
        ? r.abort()
        : r.fulfill({
            json:
              failure === "stale"
                ? { ...sample, time: now - 86400 }
                : { temperature: 3 },
          });
    });
    await page.goto(origin);
    await page.waitForSelector(".river canvas[data-ready=true]");
    await page.waitForTimeout(850);
    assert.ok(tested);
    assert.doesNotMatch(await page.locator(".place").innerText(), /°C/);
    await page.close();
  }
  console.log(
    "PASS non-blocking load, manual override, network failure and stale weather",
  );
} finally {
  await browser.close();
}
