import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
fs.mkdirSync("review", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1440, 390]) {
    let p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 980 },
      hasTouch: width === 390,
      reducedMotion: width === 390 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const click = (sel) =>
        p
          .locator(
            sel.startsWith("#") || sel.includes(" ")
              ? sel
              : "[data-a=" + sel + "]",
          )
          .first()
          .click(),
      wait = (n) => p.waitForTimeout(n),
      shot = (name) =>
        p.screenshot({ path: "review/" + name + width + ".jpg", quality: 90 });
    await p.goto("http://127.0.0.1:4175");
    await wait(1500);
    console.log(
      width,
      errors,
      await p.evaluate(() => [
        document.body.scrollWidth,
        performance.getEntriesByType("navigation")[0].loadEventEnd,
        performance
          .getEntriesByType("resource")
          .reduce((n, r) => n + r.transferSize, 0),
      ]),
    );
    await shot("store");
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    await click("#deck canvas");
    await wait(1400);
    assert.notEqual(await p.locator("#time").innerText(), "0:00");
    await click("[data-a=side] >> nth=1");
    await click("[data-a=speed] >> nth=1");
    await wait(900);
    await shot("playing");
    await click("#play");
    await click("#crateBtn");
    await click("forward");
    await click("pull");
    await wait(800);
    await shot("crate");
    await click("pull");
    await click("#play");
    await wait(500);
    await click("#play");
    await p.fill("#find input", "Flora");
    assert.equal(await p.locator("article").count(), 1);
    await click("like");
    await click("likes");
    await click("dialog [data-a=add]");
    await click("close");
    await p.reload();
    await click("cart");
    await click("plus");
    await click("minus");
    await click("checkout");
    await p.fill("form input:first-of-type >> nth=0", "Test");
    await p.fill("input[type=email]", "test@example.org");
    await click("form button");
    await p.waitForSelector("dialog.done");
    await click("close");
    await click("article .album");
    await click("dialog .track");
    await wait(600);
    await click("#play");
    console.log("OK", width, errors);
    assert.equal(errors.length, 0);
    await p.close();
  }
} finally {
  await browser.close();
}
