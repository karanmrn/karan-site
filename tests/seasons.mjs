import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const origin = "http://127.0.0.1:" + (process.env.PORT || 3480);
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      hasTouch: width === 390,
      isMobile: width === 390,
    });
    p.setDefaultTimeout(5000);
    await p.goto(origin + "/seasons#1");
    await p.waitForSelector(".river canvas[data-ready=true]");
    const shelf = p.locator(".shelf");
    const current = p.locator(".sleeve[aria-pressed=true]");
    const box = await shelf.boundingBox();
    const x = width / 2,
      y = box.y + box.height / 2;
    const first = await current.boundingBox();
    const touch = await p.context().newCDPSession(p);
    async function move(type, left) {
      if (width === 390)
        await touch.send("Input.dispatchTouchEvent", {
          type: "touch" + type,
          touchPoints: type === "End" ? [] : [{ x: left, y }],
        });
      else if (type === "Start") {
        await p.mouse.move(left, y);
        await p.mouse.down();
      } else if (type === "Move") await p.mouse.move(left, y);
      else await p.mouse.up();
    }
    await move("Start", x);
    for (let i = 1; i <= 7; i++) await move("Move", x - 12 * i);
    await p.waitForTimeout(45);
    assert.ok(
      (await current.boundingBox()).x < first.x - 30,
      "The record did not follow the drag",
    );
    await move("End");
    await p.waitForURL("**/seasons#2");
    await p.keyboard.press("ArrowLeft");
    await p.keyboard.press("ArrowLeft");
    await p.waitForURL("**/seasons#8");
    await p.keyboard.press("ArrowRight");
    await p.waitForURL("**/seasons#1");
    await p.waitForTimeout(400);
    assert.equal(
      await shelf.evaluate((e) => e.getAnimations({ subtree: true }).length),
      0,
    );
    assert.ok(Math.abs((await current.boundingBox()).x - first.x) < 2);
    if (width === 1440) {
      await p.mouse.move(x, y);
      for (let i = 0; i < 5; i++) await p.mouse.wheel(48, 0);
      await p.waitForURL("**/seasons#2");
      await p.waitForFunction(
        () =>
          document
            .querySelector(".sleeve[aria-pressed=true]")
            .style.getPropertyValue("--off") === "0",
      );
      assert.equal(await p.evaluate(() => scrollY), 0);
    }
    await p.getByRole("button", { name: "Select Everest" }).click();
    assert.equal(
      await p.locator(".chapter a").getAttribute("href"),
      "/resume#floor-2",
    );
    await p.reload();
    await p.locator('.sleeve[aria-pressed=true][data-index="2"]').waitFor();
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForSelector(".river[data-paused=true]");
    await p.keyboard.press("ArrowLeft");
    await p.waitForURL("**/seasons#2");
    assert.equal(
      await shelf.evaluate((e) => e.getAnimations({ subtree: true }).length),
      0,
    );
    console.log(
      width,
      "PASS drag, quick reversal, wrap, saved chapter and reduced motion",
    );
    await p.close();
  }
} finally {
  await browser.close();
}
