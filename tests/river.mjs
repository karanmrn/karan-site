// Run against the local production preview with Chrome and playwright-core.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = "http://127.0.0.1:3480";
const browser = await chromium.launch({ channel: "chrome" });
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
    for (const id of ["pub", "os", "after-hours", "x"]) await go(id);
    await p.getByRole("button", { name: "Meme replies" }).click();
    await p.getByRole("button", { name: "Next post" }).click();
    await p.locator('#stop-x iframe[src*="2118270601651532153"]').waitFor();
    await p.getByRole("button", { name: "Off duty" }).click();
    await p.getByText("2020 in two posts").waitFor();
    await p.goto(origin + "/#to-x");
    await p.waitForFunction(() => !document.getElementById("stop-x").inert);
    await go("pub");
    await p
      .locator("#stop-pub .taps")
      .getByRole("button", { name: "Budget" })
      .click();
    await p.waitForURL(origin + "/pub?tap=1");
    await p
      .locator(".pub-panel")
      .getByRole("button", { name: "Budget", pressed: true })
      .waitFor();
    await p.goBack();
    await p.waitForURL(origin + "/#to-pub");
    await p.waitForFunction(() => !document.getElementById("stop-pub").inert);
    assert.deepEqual(errors, []);
    await p.close();
    console.log("Passed London route at", width);
  }
} finally {
  await browser.close();
}
