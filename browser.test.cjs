// Run separately with playwright-core and Edge installed.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const files = ["index.html", "app.js", "core.js", "demo.js", "style.css"];
(async () => {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 850 },
    });
    page.setDefaultTimeout(5000);
    page.on("dialog", (d) => d.accept());
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    if (!process.env.SITE)
      await page.route("https://example.test/**", (route) => {
        const file =
          new URL(route.request().url()).pathname.slice(1) || "index.html";
        return files.includes(file)
          ? route.fulfill({ path: path.join(__dirname, file) })
          : route.abort();
      });
    await page.goto(process.env.SITE || "https://example.test/");
    const click = (s) => page.locator(s).first().click();
    const section = (s) => click('[data-go="' + s + '"]');
    const width = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    await width();
    await click('[data-rate$=",0,2"]');
    await click('[data-win="0"]');
    await page.fill("#note", "<em>private</em>");
    await page.reload();
    assert.equal(await page.inputValue("#note"), "<em>private</em>");
    await click("#submit");
    await section("report");
    await width();
    const download = async (id) => {
      const wait = page.waitForEvent("download");
      await click(id);
      return fs.readFileSync(await (await wait).path(), "utf8");
    };
    const me = JSON.parse(await download("#backup"));
    assert.equal(me.votes[0].win, me.flip[0]);
    assert.equal(me.votes[0].ratings[me.flip[0]][0], 2);
    me.user = "other";
    me.votes[0].win = 3;
    const upload = (id, name, raw) =>
      page.setInputFiles(id, {
        name,
        mimeType: "application/json",
        buffer: Buffer.from(raw),
      });
    await upload("#merge", "second.json", JSON.stringify(me));
    await page.getByText(/1 道分歧题/).waitFor();
    await click("#cases summary");
    await page.fill("#reason0", "reviewed-example");
    await click("[data-rule]");
    await page.reload();
    await section("report");
    await page.getByText(/✓ 已裁决/).waitFor();
    assert.ok((await download("#csv")).includes("reviewed-example"));
    assert.ok((await download("#csv")).includes("both_bad"));
    await section("library");
    await width();
    const task = await download("#task");
    await upload("#restore", "task.json", task);
    await page.waitForSelector("#submit");
    await section("library");
    if (process.env.MR_FILE)
      await page.setInputFiles("#import", process.env.MR_FILE);
    else await click("#fetch");
    await click("#pair");
    await page.getByText("0 / 300 已提交").waitFor();
    await width();
    await page.setViewportSize({ width: 1366, height: 900 });
    await click('[data-win="1"]');
    await click("#submit");
    await section("report");
    await page.getByText(/完整配对集/).waitFor();
    assert.ok((await page.content()).includes("225/300"));
    assert.deepEqual(errors, []);
    console.log("Browser checks passed");
  } finally {
    await browser.close();
  }
})();
