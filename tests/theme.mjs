import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const origin = "http://127.0.0.1:" + (process.env.PORT || 3480);
  for (const width of [1440, 390]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      colorScheme: "dark",
      reducedMotion: "reduce",
      hasTouch: width === 390,
      isMobile: width === 390,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(5000);
    const button = (name) => page.getByRole("button", { name, exact: true });
    async function expectTheme(theme) {
      await page.waitForFunction(
        (t) =>
          document.documentElement.dataset.theme === t &&
          getComputedStyle(document.documentElement).colorScheme === t,
        theme,
      );
      await button(
        "Switch to " + (theme === "light" ? "dark" : "light") + " mode",
      ).waitFor();
    }
    await page.goto(origin);
    const scene = page.locator(".river canvas[data-ready=true]");
    await scene.waitFor();
    await expectTheme("dark");
    assert.equal(
      await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .some((r) => r.name.includes("/london-")),
      ),
      false,
      "Downloaded a fallback with WebGL active",
    );
    const before = await scene.screenshot();
    await page.emulateMedia({ colorScheme: "light" });
    await expectTheme("light");
    assert.ok(!before.equals(await scene.screenshot()));
    const leg = await page.locator("#to-pub").evaluate((el) => el.offsetTop);
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), leg);
    await page
      .locator("#stop-pub:not([inert]) .walkspace[data-painted=true]")
      .waitFor();
    const rooms = await page.locator("canvas").elementHandles();
    await button("Switch to dark mode").click();
    await expectTheme("dark");
    for (const canvas of rooms)
      assert.ok(await canvas.evaluate((el) => el.isConnected));
    assert.ok(Math.abs((await page.evaluate(() => scrollY)) - leg) <= 1);
    await page.reload();
    await scene.waitFor();
    await expectTheme("dark");
    await button("Menu").click();
    await button("City settings").click();
    await button("Use device theme").click();
    await expectTheme("light");
    await page.emulateMedia({ colorScheme: "dark" });
    await expectTheme("dark");
    assert.deepEqual(errors, []);
    console.log(
      width,
      "PASS device theme, reduced motion, position, persistence and reset",
    );
    await page.close();
  }
  const fallback = await browser.newPage({ colorScheme: "light" });
  await fallback.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await fallback.goto(origin);
  const canvas = fallback.locator(".river canvas[data-ready=false]");
  await canvas.waitFor();
  const still = () =>
    canvas.evaluate((el) => getComputedStyle(el).backgroundImage);
  assert.ok((await still()).includes("/images/day/london-0.webp"));
  await fallback.getByRole("button", { name: "Switch to dark mode" }).click();
  assert.ok((await still()).includes("/images/london-0.webp"));
  console.log("PASS WebGL fallback in both modes");
} finally {
  await browser.close();
}
