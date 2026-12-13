import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const base = "http://127.0.0.1:" + (process.env.PORT || 3480);
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(6500);
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    window.nodes = [];
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest instanceof AudioDestinationNode) {
        const probe = this.context.createAnalyser();
        connect.call(this, probe);
        window.probe = probe;
      }
      if (this instanceof StereoPannerNode) window.nodes.push(this);
      return connect.call(this, dest, ...args);
    };
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const sounds = [];
  p.on("request", (r) => {
    if (r.url().includes("/audio/")) sounds.push(r.url());
  });
  await p.route("**/api/desk", (r) =>
    r.fulfill({
      json: {
        repo: "karanmrn/kstack",
        action: "Pushed",
        date: new Date().toISOString(),
      },
    }),
  );
  await p.route("**/api/weekend", (r) =>
    r.fulfill({
      json: {
        name: "British Grand Prix",
        circuit: "Silverstone Circuit",
        start: "14:00",
      },
    }),
  );
  await p.goto(base);
  await p.waitForSelector(".river canvas[data-ready=true]");
  assert.equal(sounds.length, 0);
  await p.locator(".fly").click();
  await p.waitForSelector(
    "#stop-pub:not([inert]) .walkspace[data-painted=true]",
  );
  await p.waitForFunction(
    () => document.documentElement.dataset.sound === "pub",
  );
  assert.equal(sounds.length, 3);
  await p.waitForFunction(() => {
    const samples = new Float32Array(1024);
    window.probe.getFloatTimeDomainData(samples);
    return samples.some((v) => Math.abs(v) > 0.003);
  });
  await p.waitForURL("**/#to-pub");
  await p.locator("#stop-pub .walk").focus();
  await p.waitForTimeout(150);
  const pan = await p.evaluate(() => window.nodes[1].pan.value);
  await p.keyboard.down("ArrowRight");
  await p.waitForTimeout(340);
  await p.keyboard.up("ArrowRight");
  await p.waitForFunction(
    (pan) => Math.abs(window.nodes[1].pan.value - pan) > 0.12,
    pan,
  );
  console.log("PASS non-silent output and spatial movement");
  await p.keyboard.press("m");
  await p.waitForFunction(
    () =>
      document.documentElement.dataset.sound === "off" &&
      window.probe.context.state === "suspended",
  );
  await p.locator('.river-line a[href="#to-os"]').click();
  await p.waitForSelector(
    "#stop-os:not([inert]) .walkspace[data-painted=true]",
  );
  await p
    .locator("#stop-os")
    .getByText(/karanmrn\/kstack/)
    .waitFor();
  await p.waitForTimeout(800);
  await p.goto(base);
  await p
    .locator(".fly")
    .getByText(/Karan OS/)
    .first()
    .waitFor();
  await p.locator(".fly").click();
  await p.waitForSelector("#stop-os:not([inert])");
  await p.goto(base + "/after-hours");
  await p
    .getByText(/British Grand Prix/)
    .first()
    .waitFor();
  await p.goto(base);
  await p
    .locator(".fly")
    .getByText(/After Hours/)
    .first()
    .waitFor();
  await p.locator(".open-index").click();
  await p.getByText("City settings").click();
  await p.getByText(/Clear my trail/).click();
  await p.reload();
  await p
    .locator(".fly")
    .getByText(/Fly through London/)
    .first()
    .waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS sound opt-in, pub crossfade, mute, public desk, resume, race weekend, clear trail",
  );
} finally {
  await browser.close();
}
