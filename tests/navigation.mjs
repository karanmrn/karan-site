import { chromium } from "playwright-core";
import assert from "node:assert/strict";

const base = "http://127.0.0.1:" + (process.env.PORT || 3480);
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(7000);
  await page.goto(base + "/os");
  const search = page.getByRole("button", { name: "Search Karan OS" });
  await search.click();
  const options = page.getByRole("option");
  await options.first().waitFor();
  const names = await options.allTextContents();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const link = page
    .getByRole("navigation", { name: "Destinations" })
    .getByRole("link", { name: "Projects" });
  await link.evaluate((a) =>
    a.addEventListener(
      "click",
      () => {
        const start = performance.now();
        function sample() {
          if (
            location.pathname === "/projects" &&
            document.querySelector("main h1")?.textContent === "Projects" &&
            !document.activeViewTransition
          )
            performance.measure("interactive projects", { start });
          else requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      },
      { once: true },
    ),
  );
  await link.click();
  await page.waitForFunction(
    () => performance.getEntriesByName("interactive projects").length,
  );
  const elapsed = await page.evaluate(
    () => performance.getEntriesByName("interactive projects")[0].duration,
  );
  console.log("Menu to Projects", Math.round(elapsed), "ms", names);
  // Catch the frozen first second, allowing for slower software-rendered WebGL.
  assert.ok(elapsed < 900, "Navigation blocked the Projects page");
  assert.match(names[0], /^Projects/);
  assert.doesNotMatch(names.join(" "), /Failures|Replay a fix/i);
  for (const retired of ["museum", "replay"]) {
    await page.goto(base + "/os?app=" + retired);
    await search.waitFor();
    await search.click();
    await page.getByRole("option", { name: /^Projects/ }).click();
    await page.waitForURL(base + "/projects");
  }
  console.log("PASS Projects shortcut and retired links");
  await page.close();
  for (const width of [1440, 390]) {
    const small = width === 390;
    const studio = await browser.newPage({
      viewport: { width, height: small ? 844 : 900 },
      isMobile: small,
      hasTouch: small,
    });
    studio.setDefaultTimeout(7000);
    for (const [i, name] of ["PubMaxx", "Evie", "kstack"].entries()) {
      await studio.goto(base + "/os", { waitUntil: "domcontentloaded" });
      await studio.waitForSelector(".walkspace[data-painted=true]");
      // The right monitor must work as soon as it appears.
      if (small) await studio.touchscreen.tap(316, 348 + 15 * i);
      else await studio.mouse.click(930, 297 + 31 * i);
      const sheet = studio.getByRole("dialog", { name, exact: true });
      await sheet.waitFor();
      assert.equal(studio.url(), base + "/projects#" + name.toLowerCase());
      await studio.keyboard.press("Escape");
      await sheet.waitFor({ state: "hidden" });
      await studio.waitForURL(base + "/projects");
    }
    console.log("PASS Right monitor at", width);
    await studio.close();
  }
} finally {
  await browser.close();
}
