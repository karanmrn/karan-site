import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(6000);
  const base = "http://127.0.0.1:" + (process.env.PORT || 3480);
  await page.goto(base + "/os?app=lab");
  const click = (name) => page.getByRole("button", { name }).click();
  await page.getByLabel("Your idea").fill("Poll for race day");
  await click(/Plan it/);
  await click(/Assemble prototype/);
  for (const item of ["London", "Chennai"]) {
    await page.getByLabel("New item").fill(item);
    await page.getByLabel("New item").press("Enter");
  }
  await page.getByRole("button", { name: "Vote · 0" }).first().click();
  await page.keyboard.press("Escape");
  await page.waitForURL(base + "/os");
  await page.keyboard.press("Control+k");
  const search = page.getByRole("combobox", { name: "Search Karan OS" });
  await search.fill("agent lab");
  await search.press("Enter");
  await page.waitForURL(base + "/os?app=lab");
  await page.getByRole("button", { name: "Vote · 1" }).waitFor();
  await page.keyboard.press("Control+k");
  await search.waitFor();
  assert.equal(await search.inputValue(), "");
  await search.fill("twitter");
  await search.press("Enter");
  await page.waitForURL(base + "/x");
  await page.goto(base + "/os");
  await click(/Search Karan OS/);
  await search.fill("met lewis");
  await search.press("Enter");
  await page
    .locator('.paper-window iframe[src*="1716540745442558021"]')
    .waitFor();
  console.log("PASS Studio draft, search reset and X navigation");
} finally {
  await browser.close();
}
