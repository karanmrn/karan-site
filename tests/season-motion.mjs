import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    page.setDefaultTimeout(6000);
    await page.goto(
      "http://127.0.0.1:" + (process.env.PORT || 3480) + "/seasons#1",
    );
    await page.waitForSelector(".river canvas[data-ready=true]");
    await page.evaluate(() => document.fonts.ready);
    // Check the rendered geometry, including the frame where the front cover changes.
    await page.evaluate(() => {
      const [a, b] = document.querySelectorAll(".sleeve");
      const actions = document.querySelector(".chapter .options");
      const f = (window.samples = []);
      function sample() {
        const left = a.getBoundingClientRect(),
          right = b.getBoundingClientRect();
        f.push({
          x: left.x,
          y: actions.getBoundingClientRect().y,
          overlap: left.right - right.left,
          front: +a.style.zIndex > +b.style.zIndex,
        });
        window.sampleFrame = requestAnimationFrame(sample);
      }
      sample();
    });
    await page.getByRole("button", { name: "Next season" }).click();
    await page.waitForTimeout(520);
    const frames = await page.evaluate(() => {
      cancelAnimationFrame(window.sampleFrame);
      return window.samples;
    });
    const swap = frames.findIndex((v) => !v.front);
    const travel = frames[0].x - frames.at(-1).x;
    const jumps = frames
      .slice(1)
      .map((f, i) => frames[i].x - f.x)
      .filter((x) => Math.abs(x) > 0.1);
    const shift = Math.max(...frames.map((f) => Math.abs(f.y - frames[0].y)));
    console.log(width, {
      swapOverlap: frames[swap]?.overlap,
      shift,
      steps: jumps.length,
      peak: Math.max(...jumps) / travel,
    });
    assert.ok(
      swap > 0 && frames[swap].overlap <= 0,
      "The covers changed stacking order while overlapping",
    );
    assert.ok(shift < 1, "The chapter controls jumped");
    assert.ok(
      jumps.length >= 14 && Math.max(...jumps) < 0.18 * travel,
      "Most of the turn happened in only a few frames",
    );
    await page
      .getByRole("button", { name: "Select London", exact: true })
      .click();
    await page.waitForTimeout(800);
    assert.ok(
      Math.abs(
        (await page.locator(".chapter .options").boundingBox()).y - frames[0].y,
      ) < 1,
    );
    if (width === 1440) {
      const box = await page.locator(".shelf").boundingBox();
      await page.mouse.move(width / 2, box.y + box.height / 2);
      await page.mouse.wheel(0, 100);
      await page.waitForURL("**/seasons#6");
      await page.waitForFunction(
        () =>
          document
            .querySelector(".sleeve[aria-pressed=true]")
            .style.getPropertyValue("--off") === "0",
      );
      assert.equal(await page.evaluate(() => scrollY), 0);
      await page.mouse.move(4, 20);
      await page.mouse.wheel(0, 100);
      await page.waitForFunction(() => scrollY > 0);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
