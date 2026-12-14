// Exercise the native scroll path without using the tour shortcuts.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const origin = "http://127.0.0.1:" + (process.env.PORT || 3480);
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(7000);
  await page.goto(origin);
  await page.waitForSelector(".river canvas[data-ready=true]");
  const leg = await page.locator("#to-pub").evaluate((el) => el.offsetTop);
  async function move(delta, reduce = false) {
    await page.evaluate((leg) => {
      const trace = document.querySelector(".traced");
      const capture = (window.samples = []);
      window.times = [];
      window.inputAt = 0;
      addEventListener(
        "scroll",
        () => {
          window.inputAt = performance.now();
        },
        { once: true, passive: true },
      );

      function frame() {
        window.times.push(performance.now());
        capture.push(
          Math.round((1 - Number(trace.style.strokeDashoffset)) * 4 * leg),
        );
        window.captureId = requestAnimationFrame(frame);
      }
      frame();
    }, leg);
    const y = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, delta);
    await page.waitForFunction(
      (target) =>
        Math.abs(window.samples.at(-1) - target) < 1 &&
        Math.abs(scrollY - target) < 1,
      y + delta,
    );
    const samples = await page.evaluate(() => {
      cancelAnimationFrame(window.captureId);
      return window.samples;
    });
    const duration = await page.evaluate(
      (target) => window.times[window.samples.indexOf(target)] - window.inputAt,
      y + delta,
    );
    // Measure the frame we reached the target, independent of test polling.
    console.log("Scroll settle", Math.round(duration), "ms");
    assert.ok(duration < 210, "Camera kept drifting after scrolling stopped");
    const steps = samples
      .slice(1)
      .map((s, i) => Math.sign(delta) * (s - samples[i]))
      .filter(Boolean);
    console.log(
      delta,
      "px",
      steps.length,
      "frames. Largest change",
      Math.max(...steps),
      "px",
    );
    assert.ok(
      steps.every((v) => v > 0),
      "Camera reversed or overshot",
    );
    if (reduce) assert.equal(steps.length, 1);
    else {
      assert.ok(
        steps.length >= 6,
        "The camera jumped directly to a wheel event",
      );
      assert.ok(
        Math.max(...steps) < Math.abs(delta) * 0.45,
        "One frame swallowed most of the scroll",
      );
    }
  }
  await move(160);
  await move(-160);
  const map = page.locator(".line-map");
  const start = await map.boundingBox();
  await page.mouse.wheel(0, leg);
  await page.waitForSelector(
    "#stop-pub:not([inert]) .walkspace[data-painted=true]",
  );
  await page.waitForFunction(
    (target) =>
      Math.abs(
        (1 - Number(document.querySelector(".traced").style.strokeDashoffset)) *
          4 -
          1,
      ) *
        target <
      0.2,
    leg,
  );
  const arrived = await map.boundingBox();
  assert.ok(
    Math.abs(start.x - arrived.x) < 1 &&
      Math.abs(start.width - arrived.width) < 1,
    "Route map changed position on arrival",
  );
  await move(160);
  await move(160);
  await page.waitForFunction(() => document.getElementById("stop-pub").inert);
  await move(-320);
  await page.waitForSelector("#stop-pub:not([inert])");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".river[data-paused=true]").waitFor();
  await move(160, true);
  console.log(
    "PASS Native wheel, stable route map, room exit, reversal and reduced motion",
  );
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await phone.goto(origin);
  const size = await phone.locator("#to-pub").evaluate((el) => el.offsetTop);
  const scene = phone.locator(".river canvas");
  await phone.evaluate(
    (y) => scrollTo({ top: y, behavior: "instant" }),
    size * 4.32,
  );
  await phone.waitForFunction(
    () => document.querySelector(".river").dataset.place === "4",
  );
  const height = await scene.evaluate((el) => el.clientHeight);
  const client = await phone.context().newCDPSession(phone);
  for (let i = 0; i <= 16; i++)
    await client.send("Input.dispatchTouchEvent", {
      type: i ? "touchMove" : "touchStart",
      touchPoints: [{ x: 130, y: 680 - i * 21 }],
    });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await phone.waitForFunction((size) => scrollY > 4.36 * size, size);
  await phone.waitForTimeout(500);
  assert.equal(
    await scene.evaluate((el) => el.clientHeight),
    height,
    "Resized the renderer while swiping into Projects",
  );
  assert.equal(await phone.locator(".river").getAttribute("data-place"), "4");
  console.log("PASS Touch handoff into Projects");
} finally {
  await browser.close();
}
