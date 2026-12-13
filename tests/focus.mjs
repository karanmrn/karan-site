import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const base = "http://127.0.0.1:" + (process.env.PORT || 3480);
try {
  for (const width of [1440, 390, 320]) {
    const mobile = width < 821;
    const page = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 900 },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.setDefaultTimeout(7000);
    await page
      .context()
      .route("https://pubmaxxing.com/**", (route) =>
        route.fulfill({ status: 200, body: "External navigation test" }),
      );
    await page.goto(base + "/pub?tap=2");
    await page.waitForSelector(".walkspace[data-painted=true]");
    assert.equal(
      await page.getByText("Room guide", { exact: true }).count(),
      0,
    );
    const external = page.getByRole("link", { name: /Pubmaxxing/i }).first();
    await external.waitFor();
    assert.equal(await external.getAttribute("target"), "_blank");
    const popup = page.waitForEvent("popup");
    if (mobile) await page.touchscreen.tap(width / 2, 844 * 0.45);
    else await page.mouse.click(width / 2, 900 * 0.45);
    const newTab = await popup;
    await newTab.waitForURL("https://pubmaxxing.com/");
    await newTab.close();
    assert.equal(new URL(page.url()).pathname, "/pub");
    await page.goto(base + "/os");
    await page.getByRole("button", { name: "Search Karan OS" }).click();
    const box = page.getByRole("combobox");
    await box.fill("game");
    const games = await page.getByRole("option").allTextContents();
    assert.equal(games.filter((text) => text.includes("Game")).length, 1);
    await box.fill("Qwen");
    await page
      .getByRole("option", { name: /local models/i })
      .first()
      .click();
    await page.getByRole("heading", { name: "Local models" }).waitFor();
    await page.goto(base + "/projects");
    assert.equal(await page.locator('main a[href*="/pull/"]').count(), 3);
    assert.equal(
      await page
        .getByRole("link", { name: /Pubmaxxing/ })
        .first()
        .getAttribute("href"),
      "https://pubmaxxing.com",
    );
    await page.goto(base + "/after-hours?mode=garage");
    await page.getByLabel("Pit lap").press("ArrowRight");
    await page.goto(base + "/after-hours?mode=court");
    assert.equal(
      await page.getByText("Free throws", { exact: true }).count(),
      0,
    );
    assert.deepEqual(errors, []);
    await page.close();
    console.log("PASS focused tour", width);
  }
} finally {
  await browser.close();
}
