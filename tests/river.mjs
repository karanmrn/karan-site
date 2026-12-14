// Run against the local production preview with Chrome and playwright-core.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = "http://127.0.0.1:" + (process.env.PORT || 3480);
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1440, 390, 320]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 320 ? 660 : 900 },
      reducedMotion: width === 320 ? "reduce" : "no-preference",
      isMobile: width < 821,
      hasTouch: width < 821,
    });
    p.setDefaultTimeout(12000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(origin);
    const canvas = await p.locator(".river canvas").elementHandle();
    const go = async (id) => {
      const target = p.locator(".river-line a[href='#to-" + id + "']");
      if (width < 821) await target.tap();
      else await target.click();
      await p.waitForFunction(
        (id) =>
          Math.abs(
            document.getElementById("to-" + id).getBoundingClientRect().top,
          ) < 2 && !document.getElementById("stop-" + id).inert,
        id,
      );
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert(
        await canvas.evaluate(
          (el) => el === document.querySelector(".river canvas"),
        ),
      );
    };
    for (const id of ["pub", "os", "projects", "contributions"]) {
      await go(id);
      if (["projects", "contributions"].includes(id)) {
        const links = p.locator("#stop-" + id + " a");
        assert.equal(await links.count(), 3);
        for (const url of await links.evaluateAll((links) =>
          links.map((a) => a.href),
        )) {
          assert.ok(
            url.startsWith(
              id === "projects"
                ? "https://github.com/karanmrn/"
                : "https://github.com/kunchenguid/",
            ),
          );
        }
        continue;
      }
      const scene = p.locator("#stop-" + id + " .walkspace[data-painted=true]");
      await scene.waitFor();
      const surface = scene.locator("canvas.walk");
      const from = await surface.getAttribute("data-position");
      await p.keyboard.down("w");
      await p.waitForFunction(
        ([name, start]) =>
          document.querySelector("#stop-" + name + " .walk").dataset
            .position !== start,
        [id, from],
      );
      await p.keyboard.up("w");
      await p.keyboard.press("r");
      await p.waitForFunction(
        ([name, start]) =>
          document.querySelector("#stop-" + name + " .walk").dataset
            .position === start,
        [id, from],
      );
    }

    await go("os");
    await p.locator("#stop-os a[href='/os']").click();
    await p.waitForURL(origin + "/os");
    await p.goBack();
    await p.waitForURL(origin + "/#to-os");
    await p.waitForFunction(() => !document.getElementById("stop-os").inert);
    await p.goto(origin + "/after-hours");
    await p.waitForSelector("main.walkspace[data-painted=true]");
    if (width === 1440) {
      const from = await p.locator("main .walk").getAttribute("data-position");
      // This patch of floor is next to the angled car. It must not open the pit wall.
      await p.mouse.click(755, 760);
      await p.waitForFunction(
        (start) =>
          document.querySelector("main .walk").dataset.position !== start,
        from,
      );
      assert.equal(new URL(p.url()).pathname, "/after-hours");
      await p.keyboard.press("r");
      await p.waitForFunction(
        (start) =>
          document.querySelector("main .walk").dataset.position === start,
        from,
      );
    }

    await p.goto(origin + "/x");
    await p.getByRole("button", { name: "Meme replies" }).click();
    await p.locator(".paper-list button").nth(1).click();
    await p
      .locator('.paper-window iframe[src*="2118270601651532153"]')
      .waitFor();
    await p.getByRole("button", { name: "Off duty" }).click();
    await p.getByText("2020 in two posts").last().waitFor();
    assert.deepEqual(errors, []);
    await p.close();
    console.log("Passed London route at", width);
  }
} finally {
  await browser.close();
}
